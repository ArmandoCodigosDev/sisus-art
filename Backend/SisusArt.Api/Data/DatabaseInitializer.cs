using Dapper;

namespace SisusArt.Api.Data;

// Crea las tablas si no existen y carga los datos iniciales si estan vacias.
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
            UNIQUE (SeccionId, Orden)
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
        Seed(connection);
    }

    // Cambios para bases de datos que ya existian antes (CREATE TABLE IF NOT EXISTS
    // no agrega columnas nuevas a una tabla que ya esta creada).
    private static void Migrar(Microsoft.Data.Sqlite.SqliteConnection connection)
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

        // Las lecciones de ejemplo traian 'REEMPLAZAR_n' como video: se cambia por el de prueba.
        connection.Execute("UPDATE Leccion SET UrlVideo = @url WHERE UrlVideo LIKE '%REEMPLAZAR%';",
            new { url = VideoDePrueba });
    }

    // Video de prueba (clase de acuarela para principiantes), el mismo que usa el frontend.
    // TODO: poner el video real de cada leccion.
    private const string VideoDePrueba = "https://www.youtube.com/watch?v=on3OEbFL_ww";

    // Solo siembra si las tablas estan vacias, asi se puede llamar en cada arranque.
    // Las lecciones 3 a 5, el video de prueba y las palabras son EJEMPLOS: reemplazalos.
    private static void Seed(Microsoft.Data.Sqlite.SqliteConnection connection)
    {
        using var tx = connection.BeginTransaction();

        if (connection.ExecuteScalar<long>("SELECT COUNT(*) FROM Curso;", transaction: tx) == 0)
        {
            var cursoId = connection.ExecuteScalar<long>("""
                INSERT INTO Curso (Titulo, Descripcion, PortadaUrl, Orden)
                VALUES ('Acuarela', 'Aprende acuarela desde cero, con calma y a tu propio ritmo.', NULL, 1);
                SELECT last_insert_rowid();
                """, transaction: tx);

            var primeros = InsertarSeccion(connection, tx, cursoId, "Primeros pasos", 1);
            var tecnicas = InsertarSeccion(connection, tx, cursoId, "Técnicas básicas", 2);

            InsertarLeccion(connection, tx, primeros, 1, "Introducción: tipos de acuarela, papel y técnicas",
                "Conoce los tipos de acuarela, el papel y las técnicas básicas.", 1);
            InsertarLeccion(connection, tx, primeros, 2, "Agua y color: ¿cómo actúa la acuarela?",
                "Aprende a mezclar agua y pigmento para activar el color.", 2);
            InsertarLeccion(connection, tx, primeros, 3, "Pinceles y cómo sostenerlos",
                "Elige tus pinceles y aprende a sostenerlos.", 3);
            InsertarLeccion(connection, tx, tecnicas, 4, "Lavado plano",
                "Cubre una zona con un color uniforme.", 1);
            InsertarLeccion(connection, tx, tecnicas, 5, "Degradado",
                "Pasa de un color intenso a uno suave.", 2);
        }

        if (connection.ExecuteScalar<long>("SELECT COUNT(*) FROM PalabraArbol;", transaction: tx) == 0)
        {
            string[] palabras =
            [
                "Luna", "Bosque", "Tormenta", "Café", "Mariposa",
                "Ventana", "Océano", "Farol", "Nube", "Raíz"
            ];
            foreach (var palabra in palabras)
            {
                connection.Execute("INSERT INTO PalabraArbol (Texto) VALUES (@Texto);",
                    new { Texto = palabra }, tx);
            }
        }

        tx.Commit();
    }

    private static long InsertarSeccion(Microsoft.Data.Sqlite.SqliteConnection connection,
        Microsoft.Data.Sqlite.SqliteTransaction tx, long cursoId, string titulo, int orden)
    {
        return connection.ExecuteScalar<long>("""
            INSERT INTO Seccion (CursoId, Titulo, Orden) VALUES (@cursoId, @titulo, @orden);
            SELECT last_insert_rowid();
            """, new { cursoId, titulo, orden }, tx);
    }

    private static void InsertarLeccion(Microsoft.Data.Sqlite.SqliteConnection connection,
        Microsoft.Data.Sqlite.SqliteTransaction tx, long seccionId, int numero, string titulo, string texto, int orden)
    {
        connection.Execute("""
            INSERT INTO Leccion (SeccionId, Titulo, UrlVideo, TextoExplicativo, UrlIlustracion, Orden)
            VALUES (@seccionId, @titulo, @url, @texto, @ilustracion, @orden);
            """,
            new
            {
                seccionId,
                titulo,
                url = VideoDePrueba,
                texto,
                ilustracion = $"/ilustraciones/acuarela-{numero:00}.png",
                orden
            }, tx);
    }
}
