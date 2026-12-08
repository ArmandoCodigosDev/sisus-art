using System.ComponentModel.DataAnnotations;

namespace SisusArt.Api.DTOs.Auth;

public class RegistroRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Nombre { get; set; } = string.Empty;

    [Required, EmailAddress, StringLength(150)]
    public string Correo { get; set; } = string.Empty;

    [Required, RegularExpression(ReglasPassword.Patron, ErrorMessage = ReglasPassword.Mensaje)]
    public string Password { get; set; } = string.Empty;
}
