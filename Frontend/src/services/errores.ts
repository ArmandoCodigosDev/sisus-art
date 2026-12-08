import { isAxiosError } from 'axios';

// Convierte un error de la API en un mensaje para mostrar en pantalla.
// La API responde { mensaje: "..." } en sus errores, o los errores de validación de ASP.NET.
export function mensajeDeError(e: unknown, porDefecto = 'Algo salió mal. Intenta otra vez.'): string {
  if (!isAxiosError(e)) return porDefecto;
  if (!e.response) return 'No se pudo conectar con el servidor. Revisa tu internet o que la API esté encendida.';

  const datos = e.response.data as { mensaje?: string; errors?: Record<string, string[]> } | undefined;
  if (datos?.mensaje) return datos.mensaje;
  const primero = datos?.errors && Object.values(datos.errors)[0]?.[0];
  if (primero) return primero;
  return porDefecto;
}

export const statusDe = (e: unknown) => (isAxiosError(e) ? e.response?.status : undefined);
