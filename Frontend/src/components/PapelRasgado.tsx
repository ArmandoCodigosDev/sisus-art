import { ReactNode } from 'react';
import { Animated, Image, StyleSheet, useWindowDimensions, View } from 'react-native';

const arriba = require('@/assets/images/papel-arriba.png');
const abajo = require('@/assets/images/papel-abajo.png');

// Papel arrugado partido en dos por una rasgadura.
// apertura: -1 = las mitades están fuera de la pantalla (arriba y abajo),
//            0 = juntas, tapando la pantalla · 1 = abiertas, se fueron por la rasgadura.
// `children` (el contenido de la carga) va encima del papel.
export function PapelRasgado({ apertura, children }: { apertura: Animated.Value; children?: ReactNode }) {
  const { height: alto } = useWindowDimensions();
  const subir = apertura.interpolate({ inputRange: [-1, 0, 1], outputRange: [-alto, 0, -alto * 0.85] });
  const bajar = apertura.interpolate({ inputRange: [-1, 0, 1], outputRange: [alto, 0, alto * 0.85] });
  const girarA = apertura.interpolate({ inputRange: [-1, 0, 1], outputRange: ['0deg', '0deg', '-4deg'] });
  const girarB = apertura.interpolate({ inputRange: [-1, 0, 1], outputRange: ['0deg', '0deg', '4deg'] });
  return (
    <View style={styles.raiz} pointerEvents="auto">
      <Animated.Image source={arriba} resizeMode="stretch" style={[styles.mitad, { transform: [{ translateY: subir }, { rotate: girarA }] }]} />
      <Animated.Image source={abajo} resizeMode="stretch" style={[styles.mitad, { transform: [{ translateY: bajar }, { rotate: girarB }] }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50, elevation: 50 },
  mitad: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
