import { Image, StyleSheet, View } from 'react-native';

// Fondo beige punteado exportado de Figma (fondo-beige.png / fondo-beige@3x.png).
export const CREMA_PUNTEADO = '#E3E1C5';

export function FondoPunteado() {
  return (
    <View style={styles.raiz} pointerEvents="none">
      <Image source={require('@/assets/images/fondo-beige.png')} style={styles.imagen} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: CREMA_PUNTEADO },
  imagen: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
