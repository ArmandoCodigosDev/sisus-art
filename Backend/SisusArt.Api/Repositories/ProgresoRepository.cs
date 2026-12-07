using Dapper;
using SisusArt.Api.Data;
using SisusArt.Api.DTOs.Progreso;

namespace SisusArt.Api.Repositories;

public interface IProgresoRepository
{
    Task<string> CompletarAsync(int usuarioId, int leccionId);
    Task<IEnumerable<ProgresoItemDto>> ObtenerPorUsuarioAsync(int usuarioId);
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
}
