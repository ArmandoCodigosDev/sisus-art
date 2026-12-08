namespace SisusArt.Api.Models;

// Solo existe un tipo de usuario: el Alumno. No hay roles.
public class Usuario
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Correo { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    // Datos del perfil (pantalla "Yo" > Editar perfil)
    public string? Apodo { get; set; }
    public string Bio { get; set; } = string.Empty;
    public int Sello { get; set; } // indice del color del sello (0 a 4)
}
