import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

const verde = require('@/assets/images/fondo-verde-log.png');
const RELACION = 1427 / 1236; // alto / ancho del PNG verde

// Fondo del inicio (como el diseño de Figma): hoja cuadriculada crema y, arriba, el techo verde
// con el borde rasgado. `alto` = hasta dónde baja el verde (se muestra la parte de abajo del PNG).
export function altoVerdeCompleto(ancho: number) {
  return Math.round(ancho * RELACION);
}

export function FondoAuth({ alto, children }: { alto: number; children?: ReactNode }) {
  const { width: w, height: h } = useWindowDimensions();
  const altoPng = altoVerdeCompleto(w);
  const altoAnim = useRef(new Animated.Value(alto)).current;
  useEffect(() => {
    // el techo verde sube o baja con un pequeño rebote
    Animated.timing(altoAnim, { toValue: alto, duration: 650, easing: Easing.out(Easing.back(1.4)), useNativeDriver: false }).start();
  }, [alto, altoAnim]);
  return (
    <View style={styles.raiz}>
      <Svg width={w} height={h} style={styles.cuadricula}>
        <Defs>
          <Pattern id="cuadro" width={22} height={22} patternUnits="userSpaceOnUse">
            <Path d="M22 0 H0 V22" fill="none" stroke="#E2DFC0" strokeWidth={1.2} />
          </Pattern>
        </Defs>
        <Rect width={w} height={h} fill="#F4F2DB" />
        <Rect width={w} height={h} fill="url(#cuadro)" />
      </Svg>
      <Animated.View style={[styles.verde, { height: altoAnim }]} pointerEvents="none">
        <Image source={verde} style={{ position: 'absolute', left: 0, bottom: 0, width: w, height: altoPng }} resizeMode="stretch" />
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#F4F2DB' },
  cuadricula: { position: 'absolute', top: 0, left: 0 },
  verde: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
});
