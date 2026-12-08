import { guardar, leer } from '@/services/almacen';

// Datos del perfil guardados en el teléfono.
// TODO: cuando exista el backend, leerlos con GET /api/perfil y guardarlos con PUT /api/perfil.
export type DatosPerfil = { nombre: string; apodo: string; correo: string; bio: string; sello: number };

export const PERFIL_INICIAL: DatosPerfil = {
  nombre: 'Kristell',
  apodo: 'kristell',
  correo: 'kristell@correo.com',
  bio: '',
  sello: 0,
};

// Colores para elegir el sello del perfil
export const COLORES_SELLO = ['#5E4630', '#3F9CC4', '#4FA36B', '#B8615A', '#7C5CBF'];

const CLAVE = 'sisus_perfil';

export async function cargarPerfil(): Promise<DatosPerfil> {
  try {
    const texto = await leer(CLAVE);
    return texto ? { ...PERFIL_INICIAL, ...JSON.parse(texto) } : PERFIL_INICIAL;
  } catch {
    return PERFIL_INICIAL;
  }
}

export async function guardarPerfil(datos: DatosPerfil): Promise<void> {
  await guardar(CLAVE, JSON.stringify(datos));
}

export const apodoValido = (s: string) => /^[a-zA-Z0-9_.]{3,20}$/.test(s);
export const correoValido = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
