using SisusArt.Api.DTOs.Progreso;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public class ProgresoService(IProgresoRepository progreso, ICursoRepository cursos)
{
    // Devuelve null si la leccion no existe.
    public async Task<ProgresoItemDto?> CompletarAsync(int usuarioId, int leccionId)
    {
        var leccion = await cursos.ObtenerLeccionAsync(leccionId);
        if (leccion is null) return null;

        var fecha = await progreso.CompletarAsync(usuarioId, leccionId);
        return new ProgresoItemDto
        {
            LeccionId = leccion.Id,
            Titulo = leccion.Titulo,
            UrlIlustracion = leccion.UrlIlustracion,
            FechaCompletado = fecha
        };
    }

    public async Task<List<ProgresoItemDto>> ObtenerAsync(int usuarioId)
        => (await progreso.ObtenerPorUsuarioAsync(usuarioId)).ToList();
}
