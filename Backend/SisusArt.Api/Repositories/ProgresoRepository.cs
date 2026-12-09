using Dapper;
using SisusArt.Api.Data;
using SisusArt.Api.DTOs.Progreso;

namespace SisusArt.Api.Repositories;

public interface IProgresoRepository
{
    Task<string> CompletarAsync(int usuarioId, int leccionId);
    Task<IEnumerable<ProgresoItemDto>> ObtenerPorUsuarioAsync(int usuarioId);
    Task<bool> EstaCompletadaAsync(int usuarioId, int leccionId);
    Task<int?> LeccionAnteriorAsync(int leccionId);
}

public class ProgresoRepository(DbConnectionFactory factory) : IProgresoRepository
{
    // Si la leccion ya estaba completada no pasa nada (UNIQUE + INSERT OR IGNORE).
    public async Task<string> CompletarAsync(int usuarioId, int leccionId)
    {
        using var connection = factory.Create();
        await connection.ExecuteAsync("""
            INSERT OR IGNORE INTO Progreso (UsuarioId, LeccionId) VALUES (@usuarioId, @leccionId);
            """, new { usuarioId, leccionId });

        return await connection.ExecuteScalarAsync<string>("""
            SELECT FechaCompletado FROM Progreso
            WHERE UsuarioId = @usuarioId AND LeccionId = @leccionId;
            """, new { usuarioId, leccionId }) ?? string.Empty;
    }

    public async Task<IEnumerable<ProgresoItemDto>> ObtenerPorUsuarioAsync(int usuarioId)
    {
        using var connection = factory.Create();
        return await connection.QueryAsync<ProgresoItemDto>("""
            SELECT p.LeccionId, l.Titulo, l.UrlIlustracion, p.FechaCompletado
            FROM Progreso p
            JOIN Leccion l ON l.Id = p.LeccionId
            WHERE p.UsuarioId = @usuarioId
            ORDER BY p.FechaCompletado;
            """, new { usuarioId });
    }

    public async Task<bool> EstaCompletadaAsync(int usuarioId, int leccionId)
    {
        using var connection = factory.Create();
        return await connection.ExecuteScalarAsync<long>(
            "SELECT COUNT(*) FROM Progreso WHERE UsuarioId = @usuarioId AND LeccionId = @leccionId;",
            new { usuarioId, leccionId }) > 0;
    }

    // La leccion que va justo antes en el mismo curso (por unidad y luego por orden),
    // aunque este en la unidad anterior. null si es la primera del curso.
    public async Task<int?> LeccionAnteriorAsync(int leccionId)
    {
        using var connection = factory.Create();
        return await connection.ExecuteScalarAsync<int?>("""
            WITH Orden AS (
                SELECT l.Id, s.CursoId,
                       ROW_NUMBER() OVER (PARTITION BY s.CursoId ORDER BY s.Orden, l.Orden) AS N
                FROM Leccion l
                JOIN Seccion s ON s.Id = l.SeccionId
            )
            SELECT a.Id
            FROM Orden a
            JOIN Orden b ON b.CursoId = a.CursoId AND b.N = a.N + 1
            WHERE b.Id = @leccionId;
            """, new { leccionId });
    }
}
