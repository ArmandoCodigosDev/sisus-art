namespace SisusArt.Api.Models;

public class Leccion
{
    public int Id { get; set; }
    public int SeccionId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string UrlVideo { get; set; } = string.Empty;
    public string TextoExplicativo { get; set; } = string.Empty;
    public string? UrlIlustracion { get; set; }
    public int Orden { get; set; }
    public string Detalle { get; set; } = string.Empty;      // linea corta de la libreta
    public string VideosExtra { get; set; } = string.Empty;  // mas videos, separados por coma
}
