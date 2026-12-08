import { axiosClient } from './axiosClient';

// Palabra al azar del Árbol de las Ideas: GET /api/arbol  →  { texto: "Luna" }
export async function pedirPalabra(): Promise<string | null> {
  try {
    const { data } = await axiosClient.get<{ texto: string }>('/arbol', { timeout: 5000 });
    return data.texto || null;
  } catch {
    return null; // sin conexión: la pantalla usa sus palabras de respaldo
  }
}
