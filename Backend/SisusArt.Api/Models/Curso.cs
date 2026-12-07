namespace SisusArt.Api.Models;

public class Curso
{
    public int Id { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public string? PortadaUrl { get; set; }
    public int Orden { get; set; }
    public bool Publicado { get; set; } = true;
}
