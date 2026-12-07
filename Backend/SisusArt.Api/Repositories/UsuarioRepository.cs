using Dapper;
using SisusArt.Api.Data;
using SisusArt.Api.Models;

namespace SisusArt.Api.Repositories;

public interface IUsuarioRepository
{
    Task<Usuario?> ObtenerPorCorreoAsync(string correo);
    Task<bool> ExisteCorreoAsync(string correo);
    Task<int> CrearAsync(Usuario usuario);
}

public class UsuarioRepository(DbConnectionFactory factory) : IUsuarioRepository
{
    public async Task<Usuario?> ObtenerPorCorreoAsync(string correo)
    {
        using var connection = factory.Create();
        // La columna Correo es NOCASE: no distingue mayusculas.
        return await connection.QuerySingleOrDefaultAsync<Usuario>("""
            SELECT Id, Nombre, Correo, PasswordHash FROM Usuario WHERE Correo = @correo;
            """, new { correo });
    }

    public async Task<bool> ExisteCorreoAsync(string correo)
    {
        using var connection = factory.Create();
        var total = await connection.ExecuteScalarAsync<long>(
            "SELECT COUNT(*) FROM Usuario WHERE Correo = @correo;", new { correo });
        return total > 0;
    }

    public async Task<int> CrearAsync(Usuario usuario)
    {
        using var connection = factory.Create();
        return await connection.ExecuteScalarAsync<int>("""
            INSERT INTO Usuario (Nombre, Correo, PasswordHash)
            VALUES (@Nombre, @Correo, @PasswordHash);
            SELECT last_insert_rowid();
            """, usuario);
    }
}
