namespace SisusArt.Api.Models;

public class Lesson
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Technique { get; set; } = string.Empty;
    public string Level { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
}
