using SisusArt.Api.DTOs.Progreso;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public enum ResultadoProgreso { Ok, NoExiste, Bloqueada }

public class ProgresoService(IProgresoRepository progreso, ICursoRepository cursos)
{
    // Marca la leccion como vista. No se puede saltar: la leccion anterior del curso
    // (aunque este en la unidad anterior) ya debe estar vista.
    public async Task<(ResultadoProgreso Resultado, ProgresoItemDto? Item)> CompletarAsync(int usuarioId, int leccionId)
    {
        var leccion = await cursos.ObtenerLeccionAsync(leccionId);
        if (leccion is null) return (ResultadoProgreso.NoExiste, null);

        // Si ya estaba vista (por ejemplo, al repasar) no se revisa el orden otra vez.
        if (!await progreso.EstaCompletadaAsync(usuarioId, leccionId))
        {
            var anterior = await progreso.LeccionAnteriorAsync(leccionId);
            if (anterior is not null && !await progreso.EstaCompletadaAsync(usuarioId, anterior.Value))
                return (ResultadoProgreso.Bloqueada, null);
        }

        var fecha = await progreso.CompletarAsync(usuarioId, leccionId);
        return (ResultadoProgreso.Ok, new ProgresoItemDto
        {
            LeccionId = leccion.Id,
            Titulo = leccion.Titulo,
            UrlIlustracion = leccion.UrlIlustracion,
            FechaCompletado = fecha
        });
    }

    public async Task<List<ProgresoItemDto>> ObtenerAsync(int usuarioId)
        => (await progreso.ObtenerPorUsuarioAsync(usuarioId)).ToList();
}
