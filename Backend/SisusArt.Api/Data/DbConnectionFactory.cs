using Microsoft.Data.Sqlite;

namespace SisusArt.Api.Data;

// Abre conexiones a SQLite y activa las llaves foraneas (SQLite las trae apagadas).
public class DbConnectionFactory(IConfiguration configuration)
{
    private readonly string _connectionString =
        configuration.GetConnectionString("DefaultConnection") ?? "Data Source=sisus_art.db";

    public SqliteConnection Create()
    {
        var connection = new SqliteConnection(_connectionString);
        connection.Open();

        using var command = connection.CreateCommand();
        command.CommandText = "PRAGMA foreign_keys = ON;";
        command.ExecuteNonQuery();

        return connection;
    }
}
