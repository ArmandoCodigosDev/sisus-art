namespace SisusArt.Api.Models;

public class Seccion
{
    public int Id { get; set; }
    public int CursoId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public int Orden { get; set; }
}
