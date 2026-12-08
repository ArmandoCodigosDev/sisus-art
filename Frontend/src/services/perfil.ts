import { axiosClient } from './axiosClient';

// Datos del perfil: GET /api/perfil para leerlos y PUT /api/perfil para guardarlos.
// En la app el apodo vacío es '' (en la API es null).
export type DatosPerfil = { nombre: string; apodo: string; correo: string; bio: string; sello: number };

export const PERFIL_INICIAL: DatosPerfil = { nombre: '', apodo: '', correo: '', bio: '', sello: 0 };

// Colores para elegir el sello del perfil (la API acepta del 0 al 4)
export const COLORES_SELLO = ['#5E4630', '#3F9CC4', '#4FA36B', '#B8615A', '#7C5CBF'];

type PerfilApi = { id: number; nombre: string; apodo: string | null; correo: string; bio: string; sello: number };

const aApp = (p: PerfilApi): DatosPerfil => ({
  nombre: p.nombre,
  apodo: p.apodo ?? '',
  correo: p.correo,
  bio: p.bio,
  sello: p.sello,
});

export async function cargarPerfil(): Promise<DatosPerfil> {
  const { data } = await axiosClient.get<PerfilApi>('/perfil');
  return aApp(data);
}

// Devuelve el perfil como quedó guardado. Si el correo o el apodo ya los usa
// alguien más, la API responde 409 con { mensaje }.
export async function guardarPerfil(datos: DatosPerfil): Promise<DatosPerfil> {
  const { data } = await axiosClient.put<PerfilApi>('/perfil', {
    nombre: datos.nombre.trim(),
    apodo: datos.apodo.trim() || null,
    correo: datos.correo.trim(),
    bio: datos.bio.trim(),
    sello: datos.sello,
  });
  return aApp(data);
}

export const apodoValido = (s: string) => /^[a-zA-Z0-9_.]{3,20}$/.test(s);
export const correoValido = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
