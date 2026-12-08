using Dapper;
using Microsoft.Data.Sqlite;
using SisusArt.Api.Data;
using SisusArt.Api.Models;

namespace SisusArt.Api.Repositories;

public interface IUsuarioRepository
{
    Task<Usuario?> ObtenerPorCorreoAsync(string correo);
    Task<Usuario?> ObtenerPorIdAsync(int id);
    Task<bool> ExisteCorreoAsync(string correo, int? excepto = null);
    Task<bool> ExisteApodoAsync(string apodo, int? excepto = null);
    Task<int?> CrearAsync(Usuario usuario);
    Task<bool> ActualizarPerfilAsync(Usuario usuario);
    Task ActualizarPasswordAsync(int id, string passwordHash);
}

public class UsuarioRepository(DbConnectionFactory factory) : IUsuarioRepository
{
    private const string Columnas = "Id, Nombre, Correo, PasswordHash, Apodo, Bio, Sello";

    // SQLITE_CONSTRAINT: se violo un UNIQUE (correo o apodo repetido).
    private static bool EsDuplicado(SqliteException ex) => ex.SqliteErrorCode == 19;

    public async Task<Usuario?> ObtenerPorCorreoAsync(string correo)
    {
        using var connection = factory.Create();
        // La columna Correo es NOCASE: no distingue mayusculas.
        return await connection.QuerySingleOrDefaultAsync<Usuario>(
            $"SELECT {Columnas} FROM Usuario WHERE Correo = @correo;", new { correo });
    }

    public async Task<Usuario?> ObtenerPorIdAsync(int id)
    {
        using var connection = factory.Create();
        return await connection.QuerySingleOrDefaultAsync<Usuario>(
            $"SELECT {Columnas} FROM Usuario WHERE Id = @id;", new { id });
    }

    public async Task<bool> ExisteCorreoAsync(string correo, int? excepto = null)
    {
        using var connection = factory.Create();
        var total = await connection.ExecuteScalarAsync<long>("""
            SELECT COUNT(*) FROM Usuario
            WHERE Correo = @correo AND (@excepto IS NULL OR Id <> @excepto);
            """, new { correo, excepto });
        return total > 0;
    }

    public async Task<bool> ExisteApodoAsync(string apodo, int? excepto = null)
    {
        using var connection = factory.Create();
        var total = await connection.ExecuteScalarAsync<long>("""
            SELECT COUNT(*) FROM Usuario
            WHERE Apodo = @apodo COLLATE NOCASE AND (@excepto IS NULL OR Id <> @excepto);
            """, new { apodo, excepto });
        return total > 0;
    }

    // Devuelve null si el correo ya existe (por ejemplo, dos registros al mismo tiempo).
    public async Task<int?> CrearAsync(Usuario usuario)
    {
        using var connection = factory.Create();
        try
        {
            return await connection.ExecuteScalarAsync<int>("""
                INSERT INTO Usuario (Nombre, Correo, PasswordHash)
                VALUES (@Nombre, @Correo, @PasswordHash);
                SELECT last_insert_rowid();
                """, usuario);
        }
        catch (SqliteException ex) when (EsDuplicado(ex))
        {
            return null;
        }
    }

    // Devuelve false si el correo o el apodo ya los tiene otra persona.
    public async Task<bool> ActualizarPerfilAsync(Usuario usuario)
    {
        using var connection = factory.Create();
        try
        {
            await connection.ExecuteAsync("""
                UPDATE Usuario
                SET Nombre = @Nombre, Correo = @Correo, Apodo = @Apodo, Bio = @Bio, Sello = @Sello
                WHERE Id = @Id;
                """, usuario);
            return true;
        }
        catch (SqliteException ex) when (EsDuplicado(ex))
        {
            return false;
        }
    }

    public async Task ActualizarPasswordAsync(int id, string passwordHash)
    {
        using var connection = factory.Create();
        await connection.ExecuteAsync(
            "UPDATE Usuario SET PasswordHash = @passwordHash WHERE Id = @id;", new { id, passwordHash });
    }
}
