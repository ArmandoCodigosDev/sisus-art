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
    // POST /api/progreso  { "leccionId": 1 }  -> marca la leccion como vista.
    // El alumno sale del token, no del cuerpo de la peticion.
    // 409 si todavia no vio la leccion anterior (no se puede saltar lecciones ni unidades).
    [HttpPost]
    public async Task<ActionResult<ProgresoItemDto>> Completar(CompletarLeccionRequest request)
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();

        var (resultado, item) = await progresoService.CompletarAsync(usuarioId.Value, request.LeccionId);
        return resultado switch
        {
            ResultadoProgreso.Ok => Ok(item),
            ResultadoProgreso.Bloqueada => Conflict(new { mensaje = "Primero termina la lección anterior." }),
            _ => NotFound()
        };
    }

    // GET /api/progreso -> las lecciones que ya vio el alumno que inicio sesion.
    [HttpGet]
    public async Task<ActionResult<List<ProgresoItemDto>>> ObtenerMio()
    {
        var usuarioId = User.ObtenerUsuarioId();
        if (usuarioId is null) return Unauthorized();
        return Ok(await progresoService.ObtenerAsync(usuarioId.Value));
    }

    // GET /api/progreso/{usuarioId} -> solo se puede consultar el propio progreso.
    [HttpGet("{usuarioId:int}")]
    public async Task<ActionResult<List<ProgresoItemDto>>> Obtener(int usuarioId)
    {
        if (User.ObtenerUsuarioId() != usuarioId) return Forbid();
        return Ok(await progresoService.ObtenerAsync(usuarioId));
    }
}
