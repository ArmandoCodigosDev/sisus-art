namespace SisusArt.Api.Models;

// Objetivo de una unidad: los sellos de la libreta de Aprende.
public class Objetivo
{
    public int Id { get; set; }
    public int SeccionId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Detalle { get; set; } = string.Empty;
    public int Orden { get; set; }
}
