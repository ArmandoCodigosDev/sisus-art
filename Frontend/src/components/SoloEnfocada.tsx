import { useIsFocused } from 'expo-router';
import { ReactNode } from 'react';

// Las pantallas del menú son transparentes (la madera la pone el _layout);
// esto evita que una pantalla inactiva se vea detrás de la activa.
export function SoloEnfocada({ children }: { children: ReactNode }) {
  return useIsFocused() ? <>{children}</> : null;
}
