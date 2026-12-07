using System.ComponentModel.DataAnnotations;

namespace SisusArt.Api.DTOs.Progreso;

public class CompletarLeccionRequest
{
    [Range(1, int.MaxValue)]
    public int LeccionId { get; set; }
}

// Una leccion completada. Sirve tambien para armar la galeria (UrlIlustracion).
// Es una clase (no record) para que Dapper la llene directo desde la consulta.
public class ProgresoItemDto
{
    public int LeccionId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string? UrlIlustracion { get; set; }
    public string FechaCompletado { get; set; } = string.Empty;
}
