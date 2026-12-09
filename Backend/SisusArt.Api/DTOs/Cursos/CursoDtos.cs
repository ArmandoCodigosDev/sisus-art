namespace SisusArt.Api.DTOs.Cursos;

public record CursoResumenDto(int Id, string Titulo, string Descripcion, string? PortadaUrl);

public record ObjetivoDto(string Titulo, string Detalle);

// Todo lo que la app necesita para mostrar la leccion en la libreta y abrirla.
// YoutubeId: el id del video (lo que va despues de v=), listo para el reproductor de la app.
// Es null si UrlVideo no es de YouTube; entonces la app usa UrlVideo directo.
public record LeccionResumenDto(
    int Id, string Titulo, string Detalle, int Orden,
    string? YoutubeId, List<string> VideosExtra, string UrlVideo, string TextoExplicativo);

// Una seccion es una unidad del curso (Orden 1, 2, 3...).
public record SeccionDto(int Id, string Titulo, int Orden, List<ObjetivoDto> Objetivos, List<LeccionResumenDto> Lecciones);

public record CursoDetalleDto(
    int Id, string Titulo, string Descripcion, string? PortadaUrl, List<SeccionDto> Secciones);

public record LeccionDetalleDto(
    int Id, int SeccionId, string Titulo, string Detalle, string UrlVideo, string? YoutubeId,
    List<string> VideosExtra, string TextoExplicativo, string? UrlIlustracion, int Orden);
