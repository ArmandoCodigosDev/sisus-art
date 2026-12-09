using SisusArt.Api.DTOs.Cursos;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public class CursoService(ICursoRepository cursos)
{
    public async Task<List<CursoResumenDto>> ObtenerCursosAsync()
    {
        var lista = await cursos.ObtenerPublicadosAsync();
        return lista
            .Select(c => new CursoResumenDto(c.Id, c.Titulo, c.Descripcion, c.PortadaUrl))
            .ToList();
    }

    // Curso con sus secciones y las lecciones de cada seccion.
    public async Task<CursoDetalleDto?> ObtenerDetalleAsync(int id)
    {
        var curso = await cursos.ObtenerPorIdAsync(id);
        if (curso is null) return null;

        var secciones = await cursos.ObtenerSeccionesAsync(id);
        var lecciones = (await cursos.ObtenerLeccionesDeCursoAsync(id)).ToList();
        var objetivos = (await cursos.ObtenerObjetivosDeCursoAsync(id)).ToList();

        var seccionesDto = secciones
            .Select(s => new SeccionDto(
                s.Id,
                s.Titulo,
                s.Orden,
                objetivos
                    .Where(o => o.SeccionId == s.Id)
                    .OrderBy(o => o.Orden)
                    .Select(o => new ObjetivoDto(o.Titulo, o.Detalle))
                    .ToList(),
                lecciones
                    .Where(l => l.SeccionId == s.Id)
                    .OrderBy(l => l.Orden)
                    .Select(l => new LeccionResumenDto(l.Id, l.Titulo, l.Detalle, l.Orden,
                        YouTube.ExtraerId(l.UrlVideo), IdsExtra(l.VideosExtra), l.UrlVideo, l.TextoExplicativo))
                    .ToList()))
            .ToList();

        return new CursoDetalleDto(curso.Id, curso.Titulo, curso.Descripcion, curso.PortadaUrl, seccionesDto);
    }

    public async Task<LeccionDetalleDto?> ObtenerLeccionAsync(int id)
    {
        var l = await cursos.ObtenerLeccionAsync(id);
        return l is null
            ? null
            : new LeccionDetalleDto(l.Id, l.SeccionId, l.Titulo, l.Detalle, l.UrlVideo, YouTube.ExtraerId(l.UrlVideo),
                IdsExtra(l.VideosExtra), l.TextoExplicativo, l.UrlIlustracion, l.Orden);
    }

    // "url1,url2" -> ids de YouTube de los videos extra
    private static List<string> IdsExtra(string videosExtra) =>
        videosExtra.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(v => YouTube.ExtraerId(v) ?? v)
            .ToList();
}
