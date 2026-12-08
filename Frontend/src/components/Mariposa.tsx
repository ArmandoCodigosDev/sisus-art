import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const nativo = Platform.OS !== 'web';
const ALA = 26; // ancho de cada ala

const TRAZO = '#C26A84'; // rosa oscuro suave (como el crayón de la referencia)

function Ala({ derecha }: { derecha?: boolean }) {
  return (
    <Svg width={ALA} height={44} viewBox="0 0 26 44" style={derecha ? { transform: [{ scaleX: -1 }] } : undefined}>
      {/* relleno pastel */}
      <Path d="M25 22 C 19 12, 10 5, 2 4 C 1 12, 6 21, 25 25 Z" fill="#F8C3D2" opacity={0.85} />
      <Path d="M25 26 C 17 27, 9 31, 5 41 C 14 42, 23 36, 25 30 Z" fill="#FADCE5" opacity={0.9} />
      {/* detalles suaves por dentro */}
      <Path d="M23 23 C 18 17, 13 13, 8 11" fill="none" stroke="#F09AB4" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
      <Path d="M22 29 C 17 31, 13 34, 11 38" fill="none" stroke="#F09AB4" strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
      {/* contorno blando y entrecortado, como dibujado a crayón */}
      <Path d="M25 22 C 19 12, 10 5, 2 4 C 1 11, 4 17, 9 21" fill="none" stroke={TRAZO} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      <Path d="M12 23 C 16 24, 21 25, 25 25" fill="none" stroke={TRAZO} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
      <Path d="M24 27 C 16 28, 9 31, 5 41 C 11 42, 17 40, 21 36" fill="none" stroke={TRAZO} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
    </Svg>
  );
}

// Mariposa: entra volando, se posa a un lado del logo moviendo apenas las alas
// y, cuando `sale` es true, se va volando. Va dentro del contenedor del logo (se mueve con él).
export function Mariposa({ sale, style, retraso = 0, ritmo = 1 }: { sale: boolean; style?: object; retraso?: number; ritmo?: number }) {
  const [fase, setFase] = useState<'entra' | 'posada' | 'sale' | 'fuera'>('entra');
  const vuelo = useRef(new Animated.Value(0)).current; // 0 → 1 mientras entra o sale
  const aleteo = useRef(new Animated.Value(1)).current; // escala horizontal de las alas
  const opacidad = useRef(new Animated.Value(retraso ? 0 : 1)).current;

  // aleteo: rápido al volar, lento y suave al posarse
  useEffect(() => {
    if (fase === 'fuera') return;
    const rapido = fase !== 'posada';
    const d = (rapido ? 110 : 650) * (rapido ? Math.sqrt(ritmo) : ritmo);
    const hasta = rapido ? 0.25 : 0.55;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(aleteo, { toValue: hasta, duration: d, easing: Easing.inOut(Easing.quad), useNativeDriver: nativo }),
        Animated.timing(aleteo, { toValue: 1, duration: d, easing: Easing.inOut(Easing.quad), useNativeDriver: nativo }),
        ...(rapido ? [] : [Animated.delay(500)]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [fase, aleteo, ritmo]);

  useEffect(() => {
    if (fase !== 'entra') return;
    vuelo.setValue(0);
    const t = setTimeout(() => {
      opacidad.setValue(1);
      Animated.timing(vuelo, { toValue: 1, duration: 3000 * ritmo, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start(() => setFase('posada'));
    }, retraso);
    return () => clearTimeout(t);
  }, [fase, vuelo, opacidad, retraso, ritmo]);

  useEffect(() => {
    if (!sale || fase === 'sale' || fase === 'fuera') return;
    vuelo.stopAnimation();
    vuelo.setValue(0);
    opacidad.setValue(1);
    setFase('sale');
    Animated.parallel([
      Animated.timing(vuelo, { toValue: 1, duration: 2200 * ritmo, easing: Easing.in(Easing.quad), useNativeDriver: nativo }),
      Animated.timing(opacidad, { toValue: 0, duration: 700 * ritmo, delay: 1500 * ritmo, useNativeDriver: nativo }),
    ]).start(() => setFase('fuera'));
  }, [sale, fase, vuelo, opacidad, ritmo]);

  if (fase === 'fuera') return null;

  // trayectoria con vaivenes (relativa a donde se posa)
  const entra = fase === 'entra';
  const x = vuelo.interpolate(
    entra
      ? { inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [190, 130, 60, 95, 18, 0] }
      : fase === 'sale'
        ? { inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -30, 40, 20, 120] }
        : { inputRange: [0, 1], outputRange: [0, 0] },
  );
  const y = vuelo.interpolate(
    entra
      ? { inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [-300, -200, -230, -110, -40, 0] }
      : fase === 'sale'
        ? { inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -50, -130, -190, -420] }
        : { inputRange: [0, 1], outputRange: [0, 0] },
  );
  const giro = vuelo.interpolate(
    entra
      ? { inputRange: [0, 0.5, 1], outputRange: ['-25deg', '15deg', '12deg'] }
      : { inputRange: [0, 1], outputRange: ['12deg', '20deg'] },
  );

  return (
    <Animated.View style={[styles.raiz, style, { opacity: opacidad, transform: [{ translateX: x }, { translateY: y }, { rotate: giro }] }]} pointerEvents="none">
      <Animated.View style={{ transform: [{ translateX: ALA / 2 }, { scaleX: aleteo }, { translateX: -ALA / 2 }] }}>
        <Ala />
      </Animated.View>
      <View style={styles.cuerpo} />
      <Animated.View style={{ transform: [{ translateX: -ALA / 2 }, { scaleX: aleteo }, { translateX: ALA / 2 }] }}>
        <Ala derecha />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  raiz: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  cuerpo: { width: 3, height: 17, borderRadius: 2, backgroundColor: '#C26A84', opacity: 0.85, marginHorizontal: -1 },
});
