using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Cursos;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeccionesController(CursoService cursoService) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<LeccionDetalleDto>> GetById(int id)
    {
        var leccion = await cursoService.ObtenerLeccionAsync(id);
        return leccion is null ? NotFound() : Ok(leccion);
    }
}
