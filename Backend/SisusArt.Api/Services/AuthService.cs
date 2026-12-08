using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using SisusArt.Api.DTOs.Auth;
using SisusArt.Api.Models;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public class AuthService(IUsuarioRepository usuarios, IConfiguration configuration)
{
    // Devuelve null si el correo ya esta registrado.
    public async Task<AuthResponse?> RegistrarAsync(RegistroRequest request)
    {
        var correo = request.Correo.Trim();
        if (await usuarios.ExisteCorreoAsync(correo)) return null;

        var usuario = new Usuario
        {
            Nombre = request.Nombre.Trim(),
            Correo = correo,
            // Nunca se guarda la contrasena, solo su hash.
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };
        // null si otro registro con el mismo correo se guardo justo antes.
        var id = await usuarios.CrearAsync(usuario);
        if (id is null) return null;
        usuario.Id = id.Value;

        return CrearRespuesta(usuario);
    }

    // Devuelve null si el correo o la contrasena no coinciden.
    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var usuario = await usuarios.ObtenerPorCorreoAsync(request.Correo.Trim());
        if (usuario is null || !BCrypt.Net.BCrypt.Verify(request.Password, usuario.PasswordHash))
            return null;

        return CrearRespuesta(usuario);
    }

    // Devuelve false si la contrasena actual no coincide (o el usuario ya no existe).
    public async Task<bool> CambiarClaveAsync(int usuarioId, CambiarClaveRequest request)
    {
        var usuario = await usuarios.ObtenerPorIdAsync(usuarioId);
        if (usuario is null || !BCrypt.Net.BCrypt.Verify(request.Actual, usuario.PasswordHash))
            return false;

        await usuarios.ActualizarPasswordAsync(usuarioId, BCrypt.Net.BCrypt.HashPassword(request.Nueva));
        return true;
    }

    private AuthResponse CrearRespuesta(Usuario usuario)
    {
        var key = configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("Falta Jwt:Key en appsettings.json");
        var minutos = configuration.GetValue<int>("Jwt:ExpireMinutes", 120);

        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, usuario.Correo),
                new Claim(JwtRegisteredClaimNames.Name, usuario.Nombre)
            }),
            Issuer = configuration["Jwt:Issuer"],
            Audience = configuration["Jwt:Audience"],
            Expires = DateTime.UtcNow.AddMinutes(minutos),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
                SecurityAlgorithms.HmacSha256)
        };

        var token = new JsonWebTokenHandler().CreateToken(descriptor);
        return new AuthResponse(token, usuario.Id, usuario.Nombre, usuario.Correo);
    }
}
