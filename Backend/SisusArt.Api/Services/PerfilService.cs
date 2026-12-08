using SisusArt.Api.DTOs.Perfil;
using SisusArt.Api.Models;
using SisusArt.Api.Repositories;

namespace SisusArt.Api.Services;

public enum ResultadoPerfil { Ok, NoExiste, CorreoRepetido, ApodoRepetido }

public class PerfilService(IUsuarioRepository usuarios)
{
    public async Task<PerfilDto?> ObtenerAsync(int usuarioId)
    {
        var usuario = await usuarios.ObtenerPorIdAsync(usuarioId);
        return usuario is null ? null : ADto(usuario);
    }

    public async Task<(ResultadoPerfil Resultado, PerfilDto? Perfil)> ActualizarAsync(
        int usuarioId, ActualizarPerfilRequest request)
    {
        var usuario = await usuarios.ObtenerPorIdAsync(usuarioId);
        if (usuario is null) return (ResultadoPerfil.NoExiste, null);

        var correo = request.Correo.Trim();
        var apodo = string.IsNullOrWhiteSpace(request.Apodo) ? null : request.Apodo.Trim();

        if (await usuarios.ExisteCorreoAsync(correo, excepto: usuarioId))
            return (ResultadoPerfil.CorreoRepetido, null);
        if (apodo is not null && await usuarios.ExisteApodoAsync(apodo, excepto: usuarioId))
            return (ResultadoPerfil.ApodoRepetido, null);

        usuario.Nombre = request.Nombre.Trim();
        usuario.Correo = correo;
        usuario.Apodo = apodo;
        usuario.Bio = request.Bio?.Trim() ?? string.Empty;
        usuario.Sello = request.Sello;

        // Por si otra persona tomo el correo o el apodo justo entre la revision y el guardado.
        if (!await usuarios.ActualizarPerfilAsync(usuario))
            return (ResultadoPerfil.CorreoRepetido, null);

        return (ResultadoPerfil.Ok, ADto(usuario));
    }

    private static PerfilDto ADto(Usuario u) => new(u.Id, u.Nombre, u.Apodo, u.Correo, u.Bio, u.Sello);
}
