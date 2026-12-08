using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Auth;
using SisusArt.Api.Security;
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

    // PUT /api/auth/cambiar-clave  { "actual": "...", "nueva": "..." }
    [Authorize]
    [HttpPut("cambiar-clave")]
    public async Task<IActionResult> CambiarClave(CambiarClaveRequest request)
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();

        if (request.Nueva == request.Actual)
            return BadRequest(new { mensaje = "La nueva contraseña debe ser distinta a la actual." });

        var cambiada = await authService.CambiarClaveAsync(usuarioId.Value, request);
        if (!cambiada)
            return BadRequest(new { mensaje = "La contraseña actual no es correcta." });
        return NoContent();
    }
}
