namespace SisusArt.Api.DTOs.Auth;

// Las mismas reglas que muestra la app en "Cambiar contraseña":
// minimo 8 caracteres, una letra mayuscula y un numero.
public static class ReglasPassword
{
    public const string Patron = @"^(?=.*[A-ZÁÉÍÓÚÑ])(?=.*\d).{8,100}$";
    public const string Mensaje = "La contraseña necesita mínimo 8 caracteres, una mayúscula y un número.";
}
