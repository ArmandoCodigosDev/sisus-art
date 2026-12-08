import { useIsFocused } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

// Las pantallas del menú son transparentes (la madera la pone el _layout);
// esto evita que una pantalla inactiva se vea detrás de la activa.
// Con `mantener` la pantalla no se desmonta: solo se oculta y no recibe toques,
// para que sus animaciones sigan corriendo en segundo plano.
export function SoloEnfocada({ children, mantener = false }: { children: ReactNode; mantener?: boolean }) {
  const enfocada = useIsFocused();
  if (!mantener) return enfocada ? <>{children}</> : null;
  return (
    <View style={[styles.fill, { opacity: enfocada ? 1 : 0 }]} pointerEvents={enfocada ? 'auto' : 'none'}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
