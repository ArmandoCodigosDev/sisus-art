using Microsoft.Data.Sqlite;

namespace SisusArt.Api.Data;

public class DatabaseInitializer(IConfiguration configuration)
{
    private readonly string _connectionString =
    configuration.GetConnectionString("DefaultConnection") ?? "Data Source=sisus_art.db";

    public void Initialize()
    {
        using var connection = new SqliteConnection(_connectionString);
        connection.Open();

        using var command = connection.CreateCommand();
        command.CommandText = """
        CREATE TABLE IF NOT EXISTS Lessons (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            Title TEXT NOT NULL,
            Technique TEXT NOT NULL,
            Level TEXT NOT NULL,
            Summary TEXT NOT NULL
        );
        """;
        command.ExecuteNonQuery();
    }
}
