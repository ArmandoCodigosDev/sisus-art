import { useSyncExternalStore } from 'react';

import type { Leccion } from '@/data/lecciones';

import { axiosClient } from './axiosClient';
import { getLecciones } from './contenido';
import { statusDe } from './errores';

// Avance del alumno: qué lecciones ya vio. Se guarda en la base de datos
// (POST /api/progreso) y se lee al iniciar sesión (GET /api/progreso).
// Regla: no se puede saltar. Una lección se abre cuando la anterior del curso
// (aunque sea de la unidad anterior) ya está vista. La API revisa lo mismo.

type Estado = { vistas: Set<number>; cargado: boolean };
let estado: Estado = { vistas: new Set(), cargado: false };
let pendientes: number[] = []; // vistas que no se pudieron mandar (sin conexión); se reintentan
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

export function useProgreso() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => {
        oyentes.delete(f);
      };
    },
    () => estado,
  );
}

// ---- Reglas (se calculan con las lecciones que haya: de la API o del respaldo) ----

// Lecciones del curso en el orden en que se toman: unidad 1, unidad 2...
export function ordenDelCurso(curso: number): Leccion[] {
  return getLecciones()
    .filter((l) => l.curso === curso)
    .map((l, i) => ({ l, i }))
    .sort((a, b) => a.l.unidad - b.l.unidad || a.i - b.i)
    .map((x) => x.l);
}

export const estaVista = (id: number) => estado.vistas.has(id);

// La primera del curso siempre está abierta; las demás, si la anterior ya se vio.
export function estaAbierta(leccion: Leccion): boolean {
  if (estaVista(leccion.id)) return true;
  const orden = ordenDelCurso(leccion.curso);
  const i = orden.findIndex((l) => l.id === leccion.id);
  return i <= 0 || estaVista(orden[i - 1].id);
}

// La lección donde va el alumno: la primera que no ha visto. null si terminó el curso.
export function siguientePendiente(curso: number): Leccion | null {
  return ordenDelCurso(curso).find((l) => !estaVista(l.id)) ?? null;
}

// Unidad (1, 2, 3) donde va el alumno en el curso. Si ya terminó todo, la última.
export function unidadActual(curso: number): number {
  const orden = ordenDelCurso(curso);
  return siguientePendiente(curso)?.unidad ?? orden[orden.length - 1]?.unidad ?? 1;
}

// Una unidad está abierta si su primera lección lo está. Sin lecciones, se deja abierta.
export function unidadAbierta(curso: number, unidad: number): boolean {
  const primera = ordenDelCurso(curso).find((l) => l.unidad === unidad);
  return !primera || estaAbierta(primera);
}

// ---- Guardar y leer ----

export async function cargarProgreso() {
  try {
    const { data } = await axiosClient.get<{ leccionId: number }[]>('/progreso', { timeout: 8000 });
    estado = { vistas: new Set([...data.map((p) => p.leccionId), ...pendientes]), cargado: true };
    avisar();
    reintentar();
  } catch {
    // sin conexión: se trabaja con lo que haya; se vuelve a pedir al siguiente inicio
    if (!estado.cargado) {
      estado = { ...estado, cargado: true };
      avisar();
    }
  }
}

// Al tocar Siguiente o Terminar en una lección. Se marca al momento en la app
// y se manda a la API; si no hay conexión, se reintenta después.
export async function marcarVista(id: number) {
  if (!estado.vistas.has(id)) {
    estado = { ...estado, vistas: new Set(estado.vistas).add(id) };
    avisar();
  }
  try {
    await axiosClient.post('/progreso', { leccionId: id });
    pendientes = pendientes.filter((p) => p !== id);
  } catch (e) {
    const status = statusDe(e);
    if (status === undefined || status >= 500) {
      if (!pendientes.includes(id)) pendientes.push(id); // sin conexión o falla del servidor
    }
    // 409 (la API dice que se saltó una) o 404: se deja como está en la app;
    // al volver a cargar el progreso se corrige con lo que diga la API.
  }
}

async function reintentar() {
  for (const id of [...pendientes]) await marcarVista(id);
}

// Al cerrar sesión: el progreso es de cada alumno.
export function limpiarProgreso() {
  estado = { vistas: new Set(), cargado: false };
  pendientes = [];
  avisar();
}
