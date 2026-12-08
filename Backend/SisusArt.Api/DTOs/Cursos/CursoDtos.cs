namespace SisusArt.Api.DTOs.Cursos;

public record CursoResumenDto(int Id, string Titulo, string Descripcion, string? PortadaUrl);

public record LeccionResumenDto(int Id, string Titulo, int Orden);

public record SeccionDto(int Id, string Titulo, int Orden, List<LeccionResumenDto> Lecciones);

public record CursoDetalleDto(
    int Id, string Titulo, string Descripcion, string? PortadaUrl, List<SeccionDto> Secciones);

// YoutubeId: el id del video (lo que va despues de v=), listo para el reproductor de la app.
// Es null si UrlVideo no es de YouTube; entonces la app usa UrlVideo directo.
public record LeccionDetalleDto(
    int Id, int SeccionId, string Titulo, string UrlVideo, string? YoutubeId,
    string TextoExplicativo, string? UrlIlustracion, int Orden);
