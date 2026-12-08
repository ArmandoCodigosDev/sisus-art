using System.Text.RegularExpressions;

namespace SisusArt.Api.Services;

public static partial class YouTube
{
    // Saca el id del video (11 caracteres) de cualquiera de estas formas:
    //   https://www.youtube.com/watch?v=on3OEbFL_ww
    //   https://youtu.be/on3OEbFL_ww
    //   https://www.youtube.com/embed/on3OEbFL_ww
    //   https://www.youtube.com/shorts/on3OEbFL_ww
    // Devuelve null si no es un enlace de YouTube (por ejemplo un .mp4 directo).
    public static string? ExtraerId(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return null;
        var m = PatronId().Match(url);
        return m.Success ? m.Groups[1].Value : null;
    }

    [GeneratedRegex(@"(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/)|youtu\.be/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])")]
    private static partial Regex PatronId();
}
