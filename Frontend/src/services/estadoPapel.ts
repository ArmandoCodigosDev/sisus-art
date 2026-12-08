import { useSyncExternalStore } from 'react';

// Avisa al menú inferior cuando el papel de carga todavía tapa la pantalla
// (para que el menú aparezca solo cuando el papel ya se abrió).
let tapando = false;
const oyentes = new Set<() => void>();

export function setPapelTapando(v: boolean) {
  if (tapando === v) return;
  tapando = v;
  oyentes.forEach((f) => f());
}

export function usePapelTapando() {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => {
        oyentes.delete(f);
      };
    },
    () => tapando,
  );
}

// Cuando se cierra el papel en una pantalla (p. ej. al salir de una lección),
// la pantalla que sigue lo abre al entrar.
let pendiente = false;
export function setPapelPendiente(v: boolean) {
  pendiente = v;
}
export function consumirPapelPendiente(): boolean {
  const v = pendiente;
  pendiente = false;
  return v;
}
