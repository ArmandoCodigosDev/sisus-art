using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Perfil;
using SisusArt.Api.Security;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

// Perfil del alumno que inicio sesion (sale del token, no de la URL).
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PerfilController(PerfilService perfilService) : ControllerBase
{
    // GET /api/perfil
    [HttpGet]
    public async Task<ActionResult<PerfilDto>> Obtener()
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();

        var perfil = await perfilService.ObtenerAsync(usuarioId.Value);
        return perfil is null ? NotFound() : Ok(perfil);
    }

    // PUT /api/perfil  { "nombre", "apodo", "correo", "bio", "sello" }
    [HttpPut]
    public async Task<ActionResult<PerfilDto>> Actualizar(ActualizarPerfilRequest request)
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();

        var (resultado, perfil) = await perfilService.ActualizarAsync(usuarioId.Value, request);
        return resultado switch
        {
            ResultadoPerfil.Ok => Ok(perfil),
            ResultadoPerfil.CorreoRepetido => Conflict(new { mensaje = "Ese correo ya está registrado." }),
            ResultadoPerfil.ApodoRepetido => Conflict(new { mensaje = "Ese apodo ya lo usa alguien más." }),
            _ => NotFound()
        };
    }
}
