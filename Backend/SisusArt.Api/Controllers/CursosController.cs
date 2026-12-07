using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Cursos;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CursosController(CursoService cursoService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CursoResumenDto>>> GetAll()
        => Ok(await cursoService.ObtenerCursosAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CursoDetalleDto>> GetById(int id)
    {
        var curso = await cursoService.ObtenerDetalleAsync(id);
        return curso is null ? NotFound() : Ok(curso);
    }
}
