import { useSyncExternalStore } from 'react';

import { LECCIONES as LECCIONES_RESPALDO, type Leccion } from '@/data/lecciones';
import { OBJETIVOS as OBJETIVOS_RESPALDO, type Objetivo } from '@/data/unidades';

import { axiosClient } from './axiosClient';

// Contenido de los cursos: unidades, objetivos (sellos) y lecciones.
// Viene de la API (GET /api/cursos y GET /api/cursos/{id}). Mientras carga, o si no hay
// conexión, se usa el respaldo que viene dentro de la app (src/data/lecciones.ts y unidades.ts).
// Para cambiar el contenido real: Backend/SisusArt.Api/Data/DatabaseInitializer.cs.

type Objetivos = Record<number, Record<number, Objetivo[]>>; // [curso][unidad]
type Contenido = { lecciones: Leccion[]; objetivos: Objetivos; desdeApi: boolean };

let actual: Contenido = { lecciones: LECCIONES_RESPALDO, objetivos: OBJETIVOS_RESPALDO, desdeApi: false };
const oyentes = new Set<() => void>();

export const getLecciones = () => actual.lecciones;
export const leccionesDe = (curso: number, unidad: number) =>
  actual.lecciones.filter((l) => l.curso === curso && l.unidad === unidad);
export const objetivosDe = (curso: number, unidad: number): Objetivo[] =>
  (actual.objetivos[curso]?.[unidad] ?? []).slice(0, 2);
export const buscarLeccion = (id: string | number | undefined) =>
  actual.lecciones.find((l) => String(l.id) === String(id)) ?? actual.lecciones[0];

// Las pantallas que muestran contenido llaman esto para redibujarse cuando llega la API.
export function useContenido() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => {
        oyentes.delete(f);
      };
    },
    () => actual,
  );
}

// ---- Lo que responde la API ----
type LeccionApi = {
  id: number;
  titulo: string;
  detalle: string;
  orden: number;
  youtubeId: string | null;
  videosExtra: string[];
  urlVideo: string;
  textoExplicativo: string;
};
type SeccionApi = { orden: number; objetivos: { titulo: string; detalle: string }[]; lecciones: LeccionApi[] };
type CursoApi = { id: number; secciones: SeccionApi[] };

function convertir(cursos: CursoApi[]): Contenido {
  const lecciones: Leccion[] = [];
  const objetivos: Objetivos = {};
  for (const c of cursos) {
    for (const s of c.secciones) {
      (objetivos[c.id] ??= {})[s.orden] = s.objetivos.map((o) => ({ titulo: o.titulo, detalle: o.detalle }));
      for (const l of s.lecciones) {
        lecciones.push({
          id: l.id,
          curso: c.id,
          unidad: s.orden,
          titulo: l.titulo,
          detalle: l.detalle,
          descripcion: l.textoExplicativo,
          youtubeId: l.youtubeId,
          videosExtra: l.videosExtra.length ? l.videosExtra : undefined,
          videoUrl: l.youtubeId ? null : l.urlVideo || null,
        });
      }
    }
  }
  return { lecciones, objetivos, desdeApi: true };
}

// Se llama al abrir la app. Si falla, se queda el respaldo sin avisar: la app sigue funcionando.
export async function cargarContenido() {
  try {
    const { data: lista } = await axiosClient.get<{ id: number }[]>('/cursos', { timeout: 8000 });
    const cursos = await Promise.all(
      lista.map((c) => axiosClient.get<CursoApi>(`/cursos/${c.id}`, { timeout: 8000 }).then((r) => r.data)),
    );
    const nuevo = convertir(cursos);
    if (nuevo.lecciones.length === 0) return; // la API no tiene lecciones: mejor el respaldo
    actual = nuevo;
    oyentes.forEach((f) => f());
  } catch {
    // sin conexión o API apagada: se usa el respaldo
  }
}
