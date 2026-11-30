using Dapper;
using Microsoft.Data.Sqlite;
using SisusArt.Api.Models;

namespace SisusArt.Api.Services;

public class LessonService(IConfiguration configuration)
{
    private readonly string _connectionString =
    configuration.GetConnectionString("DefaultConnection") ?? "Data Source=sisus_art.db";

    private SqliteConnection CreateConnection() => new(_connectionString);

    public async Task<IEnumerable<Lesson>> GetAllAsync()
    {
        using var connection = CreateConnection();
        const string sql = "SELECT Id, Title, Technique, Level, Summary FROM Lessons ORDER BY Id DESC;";
        return await connection.QueryAsync<Lesson>(sql);
    }

    public async Task<Lesson?> GetByIdAsync(int id)
    {
        using var connection = CreateConnection();
        const string sql = "SELECT Id, Title, Technique, Level, Summary FROM Lessons WHERE Id = @Id;";
        return await connection.QuerySingleOrDefaultAsync<Lesson>(sql, new { Id = id });
    }

    public async Task<int> CreateAsync(Lesson lesson)
    {
        using var connection = CreateConnection();
        const string sql = """
        INSERT INTO Lessons (Title, Technique, Level, Summary)
        VALUES (@Title, @Technique, @Level, @Summary);
        SELECT last_insert_rowid();
        """;
        return await connection.ExecuteScalarAsync<int>(sql, lesson);
    }

    public async Task<bool> UpdateAsync(int id, Lesson lesson)
    {
        using var connection = CreateConnection();
        const string sql = """
        UPDATE Lessons
        SET Title = @Title,
        Technique = @Technique,
        Level = @Level,
        Summary = @Summary
        WHERE Id = @Id;
        """;
        var rows = await connection.ExecuteAsync(sql, new
        {
            Id = id,
            lesson.Title,
            lesson.Technique,
            lesson.Level,
            lesson.Summary
        });
        return rows > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        using var connection = CreateConnection();
        const string sql = "DELETE FROM Lessons WHERE Id = @Id;";
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }
}
