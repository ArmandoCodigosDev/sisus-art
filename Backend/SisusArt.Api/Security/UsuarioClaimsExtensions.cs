using System.Security.Claims;
using Microsoft.IdentityModel.JsonWebTokens;

namespace SisusArt.Api.Security;

public static class UsuarioClaimsExtensions
{
    // Lee el Id del alumno desde el claim "sub" del token JWT.
    public static int? ObtenerUsuarioId(this ClaimsPrincipal user)
    {
        var sub = user.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return int.TryParse(sub, out var id) ? id : null;
    }
}
