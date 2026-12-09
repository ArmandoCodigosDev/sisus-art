using Dapper;
using Microsoft.Data.Sqlite;

namespace SisusArt.Api.Data;

// Crea las tablas si no existen y carga el contenido de la app (cursos, unidades, lecciones, frases).
public class DatabaseInitializer(DbConnectionFactory factory)
{
    public void Initialize()
    {
        using var connection = factory.Create();

        connection.Execute("""
        -- Tabla del prototipo inicial (LessonsController), ya no se usa.
        DROP TABLE IF EXISTS Lessons;

        CREATE TABLE IF NOT EXISTS Curso (
            Id          INTEGER PRIMARY KEY AUTOINCREMENT,
            Titulo      TEXT    NOT NULL,
            Descripcion TEXT    NOT NULL DEFAULT '',
            PortadaUrl  TEXT,
            Orden       INTEGER NOT NULL DEFAULT 0,
            Publicado   INTEGER NOT NULL DEFAULT 1 CHECK (Publicado IN (0, 1))
        );

        CREATE TABLE IF NOT EXISTS Seccion (
            Id      INTEGER PRIMARY KEY AUTOINCREMENT,
            CursoId INTEGER NOT NULL REFERENCES Curso(Id) ON DELETE CASCADE,
            Titulo  TEXT    NOT NULL,
            Orden   INTEGER NOT NULL,
            UNIQUE (CursoId, Orden)
        );

        CREATE TABLE IF NOT EXISTS Leccion (
            Id               INTEGER PRIMARY KEY AUTOINCREMENT,
            SeccionId        INTEGER NOT NULL REFERENCES Seccion(Id) ON DELETE CASCADE,
            Titulo           TEXT    NOT NULL,
            UrlVideo         TEXT    NOT NULL,
            TextoExplicativo TEXT    NOT NULL DEFAULT '',
            UrlIlustracion   TEXT,
            Orden            INTEGER NOT NULL,
            Detalle          TEXT    NOT NULL DEFAULT '',  -- la linea corta que sale en la libreta
            VideosExtra      TEXT    NOT NULL DEFAULT '',  -- mas videos de YouTube, separados por coma
            UNIQUE (SeccionId, Orden)
        );

        -- Objetivos de cada unidad (los sellos de la libreta de Aprende): 1 o 2 por unidad.
        CREATE TABLE IF NOT EXISTS Objetivo (
            Id        INTEGER PRIMARY KEY AUTOINCREMENT,
            SeccionId INTEGER NOT NULL REFERENCES Seccion(Id) ON DELETE CASCADE,
            Titulo    TEXT    NOT NULL,
            Detalle   TEXT    NOT NULL DEFAULT '',
            Orden     INTEGER NOT NULL
        );

        -- Datos internos de la base, por ejemplo la version del contenido sembrado.
        CREATE TABLE IF NOT EXISTS Meta (
            Clave TEXT PRIMARY KEY,
            Valor TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS Usuario (
            Id            INTEGER PRIMARY KEY AUTOINCREMENT,
            Nombre        TEXT NOT NULL,
            Correo        TEXT NOT NULL UNIQUE COLLATE NOCASE,
            PasswordHash  TEXT NOT NULL,
            FechaRegistro TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
            Apodo         TEXT,
            Bio           TEXT NOT NULL DEFAULT '',
            Sello         INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS Progreso (
            Id              INTEGER PRIMARY KEY AUTOINCREMENT,
            UsuarioId       INTEGER NOT NULL REFERENCES Usuario(Id) ON DELETE CASCADE,
            LeccionId       INTEGER NOT NULL REFERENCES Leccion(Id) ON DELETE CASCADE,
            FechaCompletado TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
            UNIQUE (UsuarioId, LeccionId)
        );
        CREATE INDEX IF NOT EXISTS IX_Progreso_LeccionId ON Progreso (LeccionId);

        CREATE TABLE IF NOT EXISTS PalabraArbol (
            Id     INTEGER PRIMARY KEY AUTOINCREMENT,
            Texto  TEXT    NOT NULL UNIQUE COLLATE NOCASE,
            Activa INTEGER NOT NULL DEFAULT 1 CHECK (Activa IN (0, 1))
        );
        """);

        Migrar(connection);
        SembrarContenido(connection);
    }

    // Cambios para bases de datos que ya existian antes (CREATE TABLE IF NOT EXISTS
    // no agrega columnas nuevas a una tabla que ya esta creada).
    private static void Migrar(SqliteConnection connection)
    {
        var columnas = connection.Query<string>("SELECT name FROM pragma_table_info('Usuario');").ToHashSet();
        if (!columnas.Contains("Apodo"))
            connection.Execute("ALTER TABLE Usuario ADD COLUMN Apodo TEXT;");
        if (!columnas.Contains("Bio"))
            connection.Execute("ALTER TABLE Usuario ADD COLUMN Bio TEXT NOT NULL DEFAULT '';");
        if (!columnas.Contains("Sello"))
            connection.Execute("ALTER TABLE Usuario ADD COLUMN Sello INTEGER NOT NULL DEFAULT 0;");

        // El apodo es opcional, pero si se pone no se puede repetir (sin importar mayusculas).
        connection.Execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS IX_Usuario_Apodo ON Usuario (Apodo COLLATE NOCASE);");

        var deLeccion = connection.Query<string>("SELECT name FROM pragma_table_info('Leccion');").ToHashSet();
        if (!deLeccion.Contains("Detalle"))
            connection.Execute("ALTER TABLE Leccion ADD COLUMN Detalle TEXT NOT NULL DEFAULT '';");
        if (!deLeccion.Contains("VideosExtra"))
            connection.Execute("ALTER TABLE Leccion ADD COLUMN VideosExtra TEXT NOT NULL DEFAULT '';");
    }

    // ------------------------------------------------------------------
    // CONTENIDO
    // Para cambiar cursos, lecciones, objetivos o frases: edita las listas de abajo
    // y sube VersionContenido en 1. Al arrancar, la API ve la version nueva y vuelve
    // a cargar todo el contenido. OJO: eso borra el progreso de los alumnos, porque
    // las lecciones se crean de nuevo (los usuarios y sus perfiles no se tocan).
    // ------------------------------------------------------------------
    private const int VersionContenido = 2;

    private static readonly (string Titulo, string Descripcion)[] Cursos =
    {
        ("Acuarela", "Aprende acuarela desde cero, con calma y a tu propio ritmo."),
        ("Óleo", "Capas, mezclas y textura: tu primera pintura al óleo, paso a paso."),
        ("Dibujo", "Lápiz y papel para empezar a ver y trazar con calma."),
        ("Acrílico", "Colores vivos que secan rápido, para pintar sin miedo."),
    };

    private static void SembrarContenido(SqliteConnection connection)
    {
        var actual = connection.ExecuteScalar<string?>("SELECT Valor FROM Meta WHERE Clave = 'VersionContenido';");
        if (actual == VersionContenido.ToString()) return;

        using var tx = connection.BeginTransaction();

        // Se borra el contenido anterior y se reinician los ids, asi las lecciones
        // quedan con los mismos ids que en la app (1, 2, 3...).
        connection.Execute("""
            DELETE FROM Progreso;
            DELETE FROM Objetivo;
            DELETE FROM Leccion;
            DELETE FROM Seccion;
            DELETE FROM Curso;
            DELETE FROM PalabraArbol;
            DELETE FROM sqlite_sequence WHERE name IN ('Progreso', 'Objetivo', 'Leccion', 'Seccion', 'Curso', 'PalabraArbol');
            """, transaction: tx);

        var cursoIds = new Dictionary<int, long>();
        for (var i = 0; i < Cursos.Length; i++)
        {
            cursoIds[i + 1] = connection.ExecuteScalar<long>("""
                INSERT INTO Curso (Titulo, Descripcion, Orden) VALUES (@Titulo, @Descripcion, @Orden);
                SELECT last_insert_rowid();
                """, new { Cursos[i].Titulo, Cursos[i].Descripcion, Orden = i + 1 }, tx);
        }

        // Unidades: las que tengan lecciones u objetivos, en orden.
        var unidades = LeccionesSemilla.Select(l => (l.Curso, l.Unidad))
            .Concat(ObjetivosSemilla.Select(o => (o.Curso, o.Unidad)))
            .Distinct().OrderBy(u => u.Curso).ThenBy(u => u.Unidad);
        var seccionIds = new Dictionary<(int, int), long>();
        foreach (var (curso, unidad) in unidades)
        {
            seccionIds[(curso, unidad)] = connection.ExecuteScalar<long>("""
                INSERT INTO Seccion (CursoId, Titulo, Orden) VALUES (@cursoId, @titulo, @orden);
                SELECT last_insert_rowid();
                """, new { cursoId = cursoIds[curso], titulo = $"Unidad {unidad}", orden = unidad }, tx);
        }

        foreach (var grupo in LeccionesSemilla.GroupBy(l => (l.Curso, l.Unidad)))
        {
            var orden = 1;
            foreach (var l in grupo)
            {
                connection.Execute("""
                    INSERT INTO Leccion (SeccionId, Titulo, Detalle, UrlVideo, VideosExtra, TextoExplicativo, Orden)
                    VALUES (@seccionId, @Titulo, @Detalle, @video, @extra, @Descripcion, @orden);
                    """, new
                {
                    seccionId = seccionIds[grupo.Key],
                    l.Titulo,
                    l.Detalle,
                    video = UrlYouTube(l.Video),
                    extra = string.Join(",", l.Extra.Select(UrlYouTube)),
                    l.Descripcion,
                    orden = orden++
                }, tx);
            }
        }

        foreach (var grupo in ObjetivosSemilla.GroupBy(o => (o.Curso, o.Unidad)))
        {
            var orden = 1;
            foreach (var o in grupo)
            {
                connection.Execute("""
                    INSERT INTO Objetivo (SeccionId, Titulo, Detalle, Orden) VALUES (@seccionId, @Titulo, @Detalle, @orden);
                    """, new { seccionId = seccionIds[grupo.Key], o.Titulo, o.Detalle, orden = orden++ }, tx);
            }
        }

        foreach (var frase in FrasesArbol)
            connection.Execute("INSERT INTO PalabraArbol (Texto) VALUES (@frase);", new { frase }, tx);

        connection.Execute("""
            INSERT INTO Meta (Clave, Valor) VALUES ('VersionContenido', @v)
            ON CONFLICT (Clave) DO UPDATE SET Valor = excluded.Valor;
            """, new { v = VersionContenido.ToString() }, tx);

        tx.Commit();
    }

    // En las listas basta el id del video (lo que va despues de v=); se guarda el enlace completo.
    private static string UrlYouTube(string video) =>
        video.StartsWith("http") ? video : $"https://www.youtube.com/watch?v={video}";

    // ---- Generado desde Frontend/src/data (lecciones.ts y unidades.ts) e ideas.tsx ----
    private static readonly (int Curso, int Unidad, string Titulo, string Detalle, string Descripcion, string Video, string[] Extra)[] LeccionesSemilla =
    {
        (1, 1, "Introducción:", "Tipos de acuarela, papel y técnicas.",
            "Conoce las acuarelas en pastilla y en tubo, el tipo de papel que conviene usar y las primeras técnicas para empezar con calma.",
            "on3OEbFL_ww", Array.Empty<string>()),
        (1, 1, "Agua y color:", "¿Cómo actúa la acuarela?",
            "Aprende cómo se mezcla el agua con el pigmento, cuánto agua usar y cómo lograr degradados suaves.",
            "sqe59Lx_pjQ", Array.Empty<string>()),
        (1, 2, "Lección 1:", "Video de acuarela.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "BmwnLp-ajQ8", Array.Empty<string>()),
        (1, 2, "Lección 2:", "Video de acuarela.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "n8kdesBCNVA", Array.Empty<string>()),
        (1, 2, "Lección 3:", "Video de acuarela.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "iy86B95hnlg", Array.Empty<string>()),
        (1, 3, "Lección 1:", "Video de acuarela.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "p1jV-1YiN1A", Array.Empty<string>()),
        (1, 3, "Lección 2:", "Video de acuarela.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "RPUuMmP-JOA", Array.Empty<string>()),
        (2, 1, "Introducción:", "Materiales e ideas.",
            "Conoce los materiales y las primeras ideas para empezar a pintar al óleo.",
            "P6JIuVOa0Fk", Array.Empty<string>()),
        (2, 1, "Lección 2:", "Video de óleo.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "_UdPqx0_lVg", Array.Empty<string>()),
        (2, 1, "Lección 3:", "Dos videos de óleo.",
            "Mira los videos con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "9J68ueFcBp0", new[] { "XFqnnM9pbcw" }),
        (2, 2, "Lección 1:", "Video de óleo.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "7je2xgQvUCI", Array.Empty<string>()),
        (2, 2, "Lección 2:", "Video de óleo.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "wBswHyYZS3s", Array.Empty<string>()),
        (2, 3, "Lección 1:", "Video de óleo.",
            "Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.",
            "zRodSHeEoiM", Array.Empty<string>()),
    };

    private static readonly (int Curso, int Unidad, string Titulo, string Detalle)[] ObjetivosSemilla =
    {
        (1, 1, "Introducción:", "Tipos de acuarela, papel y técnicas."),
        (1, 1, "Agua y color:", "¿Cómo actúa la acuarela?"),
        (1, 2, "Técnicas:", "Lavados y degradados."),
        (1, 2, "Práctica:", "Tus primeros ejercicios."),
        (1, 3, "Proyecto:", "Une todo lo aprendido."),
        (2, 1, "Introducción:", "Materiales básicos."),
        (2, 1, "Práctica:", "Mezclas de color."),
        (2, 2, "Técnicas:", "Capas, color y textura."),
        (2, 2, "Práctica:", "Pinta con calma."),
        (2, 3, "Proyecto:", "Tu primera pintura al óleo."),
    };

    private static readonly string[] FrasesArbol =
    {
        "Un pez volando entre nubes",
        "Tu taza favorita al amanecer",
        "Un zorro con bufanda",
        "Lluvia sobre una ventana",
        "Un hongo con casita",
        "Un gato en la luna",
        "Una tetera con alas",
        "Flores dentro de un frasco",
        "Una ballena en el cielo",
        "Un faro bajo la tormenta",
        "Un pulpo con paraguas",
        "Tu sueño de anoche",
        "Un jardín en miniatura",
        "El bosque de noche",
        "Mariposas de acuarela",
        "Un atardecer rosa",
    };
}
