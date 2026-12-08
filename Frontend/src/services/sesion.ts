import { useSyncExternalStore } from 'react';

// Estado de la sesión en la app: si ya inició, qué curso eligió y qué unidad ve.
// El inicio de sesión real (token JWT) está en authService.ts; aquí solo se guarda el estado.
export const CURSOS = [
  { id: 1, titulo: 'Acuarela' },
  { id: 2, titulo: 'Óleo' },
  { id: 3, titulo: 'Dibujo' },
  { id: 4, titulo: 'Acrílico' },
];

// revisada: ya se comprobó al abrir la app si había un token guardado válido.
// Mientras sea false, las pantallas esperan en vez de mandar a la bienvenida.
type Sesion = { revisada: boolean; activa: boolean; curso: number; unidad: number }; // unidad: 0 = primera pestaña
let estado: Sesion = { revisada: false, activa: false, curso: 1, unidad: 0 };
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
  estado = { revisada: true, activa: true, curso, unidad: 0 };
  avisar();
}
// Al abrir la app: con token válido entra directo; sin token, a la bienvenida.
export function sesionRevisada(activa: boolean, curso?: number) {
  estado = { ...estado, revisada: true, activa, curso: curso ?? estado.curso, unidad: 0 };
  avisar();
}
export function cerrarSesion() {
  if (!estado.activa && estado.revisada) return;
  estado = { ...estado, revisada: true, activa: false, unidad: 0 };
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
