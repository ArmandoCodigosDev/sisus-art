using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Progreso;
using SisusArt.Api.Security;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProgresoController(ProgresoService progresoService) : ControllerBase
{
    // POST /api/progreso  { "leccionId": 1 }
    // El alumno sale del token, no del cuerpo de la peticion.
    [HttpPost]
    public async Task<ActionResult<ProgresoItemDto>> Completar(CompletarLeccionRequest request)
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();

        var resultado = await progresoService.CompletarAsync(usuarioId.Value, request.LeccionId);
        return resultado is null ? NotFound() : Ok(resultado);
    }

    // GET /api/progreso/{usuarioId} -> solo se puede consultar el propio progreso.
    [HttpGet("{usuarioId:int}")]
    public async Task<ActionResult<List<ProgresoItemDto>>> Obtener(int usuarioId)
    {
        if (User.ObtenerUsuarioId() != usuarioId) return Forbid();
        return Ok(await progresoService.ObtenerAsync(usuarioId));
    }
}
