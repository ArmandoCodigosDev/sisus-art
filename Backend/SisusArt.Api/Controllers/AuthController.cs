using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Auth;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegistroRequest request)
    {
        var respuesta = await authService.RegistrarAsync(request);
        if (respuesta is null)
            return Conflict(new { mensaje = "Ese correo ya está registrado." });
        return Ok(respuesta);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var respuesta = await authService.LoginAsync(request);
        if (respuesta is null)
            return Unauthorized(new { mensaje = "Correo o contraseña incorrectos." });
        return Ok(respuesta);
    }
}
