using SisusArt.Api.DTOs.Cursos;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public class ArbolService(IPalabraRepository palabras)
{
    public async Task<PalabraDto?> ObtenerPalabraAsync()
    {
        var palabra = await palabras.ObtenerAleatoriaAsync();
        return palabra is null ? null : new PalabraDto(palabra.Texto);
    }
}
