namespace SisusArt.Api.Models;

public class Progreso
{
    public int Id { get; set; }
    public int UsuarioId { get; set; }
    public int LeccionId { get; set; }
    // Texto ISO 8601 en UTC, por ejemplo 2026-12-06T21:30:00Z
    public string FechaCompletado { get; set; } = string.Empty;
}
