using System.ComponentModel.DataAnnotations;

namespace SisusArt.Api.DTOs.Auth;

// PUT /api/auth/cambiar-clave  { "actual": "...", "nueva": "..." }
public class CambiarClaveRequest
{
    [Required]
    public string Actual { get; set; } = string.Empty;

    [Required, RegularExpression(ReglasPassword.Patron, ErrorMessage = ReglasPassword.Mensaje)]
    public string Nueva { get; set; } = string.Empty;
}
