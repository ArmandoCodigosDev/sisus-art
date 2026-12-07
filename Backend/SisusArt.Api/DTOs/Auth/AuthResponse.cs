namespace SisusArt.Api.DTOs.Auth;

public record AuthResponse(string Token, int UsuarioId, string Nombre, string Correo);
