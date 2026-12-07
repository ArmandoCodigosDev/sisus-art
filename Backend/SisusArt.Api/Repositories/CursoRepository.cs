using Dapper;
using SisusArt.Api.Data;
using SisusArt.Api.Models;

namespace SisusArt.Api.Repositories;

public interface ICursoRepository
{
    Task<IEnumerable<Curso>> ObtenerPublicadosAsync();
    Task<Curso?> ObtenerPorIdAsync(int id);
    Task<IEnumerable<Seccion>> ObtenerSeccionesAsync(int cursoId);
    Task<IEnumerable<Leccion>> ObtenerLeccionesDeCursoAsync(int cursoId);
    Task<Leccion?> ObtenerLeccionAsync(int id);
}

public class CursoRepository(DbConnectionFactory factory) : ICursoRepository
{
    public async Task<IEnumerable<Curso>> ObtenerPublicadosAsync()
    {
        using var connection = factory.Create();
        return await connection.QueryAsync<Curso>("""
            SELECT Id, Titulo, Descripcion, PortadaUrl, Orden, Publicado
            FROM Curso WHERE Publicado = 1 ORDER BY Orden, Id;
            """);
    }

    public async Task<Curso?> ObtenerPorIdAsync(int id)
    {
        using var connection = factory.Create();
        return await connection.QuerySingleOrDefaultAsync<Curso>("""
            SELECT Id, Titulo, Descripcion, PortadaUrl, Orden, Publicado
            FROM Curso WHERE Id = @id AND Publicado = 1;
            """, new { id });
    }

    public async Task<IEnumerable<Seccion>> ObtenerSeccionesAsync(int cursoId)
    {
        using var connection = factory.Create();
        return await connection.QueryAsync<Seccion>("""
            SELECT Id, CursoId, Titulo, Orden
            FROM Seccion WHERE CursoId = @cursoId ORDER BY Orden;
            """, new { cursoId });
    }

    public async Task<IEnumerable<Leccion>> ObtenerLeccionesDeCursoAsync(int cursoId)
    {
        using var connection = factory.Create();
        return await connection.QueryAsync<Leccion>("""
            SELECT l.Id, l.SeccionId, l.Titulo, l.UrlVideo, l.TextoExplicativo, l.UrlIlustracion, l.Orden
            FROM Leccion l
            JOIN Seccion s ON s.Id = l.SeccionId
            WHERE s.CursoId = @cursoId
            ORDER BY s.Orden, l.Orden;
            """, new { cursoId });
    }

    public async Task<Leccion?> ObtenerLeccionAsync(int id)
    {
        using var connection = factory.Create();
        return await connection.QuerySingleOrDefaultAsync<Leccion>("""
            SELECT Id, SeccionId, Titulo, UrlVideo, TextoExplicativo, UrlIlustracion, Orden
            FROM Leccion WHERE Id = @id;
            """, new { id });
    }
}
