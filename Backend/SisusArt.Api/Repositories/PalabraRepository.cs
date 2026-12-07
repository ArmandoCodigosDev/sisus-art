using Dapper;
using SisusArt.Api.Data;
using SisusArt.Api.Models;

namespace SisusArt.Api.Repositories;

public interface IPalabraRepository
{
    Task<PalabraArbol?> ObtenerAleatoriaAsync();
}

public class PalabraRepository(DbConnectionFactory factory) : IPalabraRepository
{
    public async Task<PalabraArbol?> ObtenerAleatoriaAsync()
    {
        using var connection = factory.Create();
        return await connection.QueryFirstOrDefaultAsync<PalabraArbol>("""
            SELECT Id, Texto, Activa FROM PalabraArbol
            WHERE Activa = 1 ORDER BY RANDOM() LIMIT 1;
            """);
    }
}
