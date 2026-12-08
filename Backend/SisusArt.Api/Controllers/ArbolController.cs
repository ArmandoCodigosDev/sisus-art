using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.DTOs.Cursos;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ArbolController(ArbolService arbolService) : ControllerBase
{
    // GET /api/arbol  o  GET /api/arbol/palabra -> palabra aleatoria del Arbol de las Ideas
    [HttpGet]
    [HttpGet("palabra")]
    public async Task<ActionResult<PalabraDto>> GetPalabra()
    {
        var palabra = await arbolService.ObtenerPalabraAsync();
        return palabra is null ? NotFound() : Ok(palabra);
    }
}
