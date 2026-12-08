import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

const rueda = require('@/assets/images/cargaV2.png');
const nativo = Platform.OS !== 'web';
const TAM = 170;

// Lo único que va sobre el papel de carga: la rueda (cargaV2.png) girando.
// Si hay `onTerminar`, se llama después de `duracion` ms (entonces se pasa a la lección).
export function ContenidoCarga({ duracion = 2300, onTerminar }: { duracion?: number; onTerminar?: () => void }) {
  const giro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const vuelta = Animated.loop(Animated.timing(giro, { toValue: 1, duration: 1600, easing: Easing.linear, useNativeDriver: nativo }));
    vuelta.start();
    const espera = onTerminar ? setTimeout(onTerminar, duracion) : undefined;
    return () => {
      vuelta.stop();
      if (espera) clearTimeout(espera);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rotar = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={styles.centro} pointerEvents="none">
      <Animated.Image source={rueda} resizeMode="contain" style={[styles.rueda, { transform: [{ rotate: rotar }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  rueda: { width: TAM, height: TAM },
});
