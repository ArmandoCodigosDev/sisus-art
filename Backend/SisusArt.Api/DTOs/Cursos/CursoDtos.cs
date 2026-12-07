namespace SisusArt.Api.DTOs.Cursos;

public record CursoResumenDto(int Id, string Titulo, string Descripcion, string? PortadaUrl);

public record LeccionResumenDto(int Id, string Titulo, int Orden);

public record SeccionDto(int Id, string Titulo, int Orden, List<LeccionResumenDto> Lecciones);

public record CursoDetalleDto(
    int Id, string Titulo, string Descripcion, string? PortadaUrl, List<SeccionDto> Secciones);

public record LeccionDetalleDto(
    int Id, int SeccionId, string Titulo, string UrlVideo,
    string TextoExplicativo, string? UrlIlustracion, int Orden);
