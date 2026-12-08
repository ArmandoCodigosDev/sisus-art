import { useSyncExternalStore } from 'react';

// Sesión local (sin API todavía): si ya inició y qué curso eligió.
// TODO: reemplazar por POST /api/auth/login y el token JWT.
export const CURSOS = [
  { id: 1, titulo: 'Acuarela' },
  { id: 2, titulo: 'Óleo' },
  { id: 3, titulo: 'Dibujo' },
  { id: 4, titulo: 'Acrílico' },
];

let estado = { activa: false, curso: 1, unidad: 0 }; // unidad: 0 = primera pestaña de la libreta
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

export const getSesion = () => estado;
export function elegirCurso(curso: number) {
  if (estado.curso === curso) return;
  estado = { ...estado, curso, unidad: 0 };
  avisar();
}
export function elegirUnidad(unidad: number) {
  if (estado.unidad === unidad) return;
  estado = { ...estado, unidad };
  avisar();
}
export function iniciarSesion(curso: number) {
  estado = { activa: true, curso, unidad: 0 };
  avisar();
}
export function useSesion() {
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
