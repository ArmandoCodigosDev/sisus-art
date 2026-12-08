using System.ComponentModel.DataAnnotations;

namespace SisusArt.Api.DTOs.Perfil;

// Lo que devuelve GET /api/perfil (mismos campos que DatosPerfil en la app).
public record PerfilDto(int Id, string Nombre, string? Apodo, string Correo, string Bio, int Sello);

// PUT /api/perfil. Las reglas son las mismas que revisa la pantalla "Editar perfil".
public class ActualizarPerfilRequest
{
    [Required, StringLength(100, MinimumLength = 1)]
    public string Nombre { get; set; } = string.Empty;

    // Opcional: vacio o null = sin apodo.
    [RegularExpression(@"^[a-zA-Z0-9_.]{3,20}$",
        ErrorMessage = "El apodo lleva de 3 a 20 letras, números, punto o guion bajo.")]
    public string? Apodo { get; set; }

    [Required, EmailAddress, StringLength(150)]
    public string Correo { get; set; } = string.Empty;

    [StringLength(80)]
    public string? Bio { get; set; }

    // Indice del color del sello (COLORES_SELLO en la app tiene 5 colores).
    [Range(0, 4)]
    public int Sello { get; set; }
}
