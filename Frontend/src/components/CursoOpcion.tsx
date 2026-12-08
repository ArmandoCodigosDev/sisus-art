import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Texto as Text } from '@/components/Texto';
import { colors, fuentes } from '@/styles/colors';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LARGO_PALOMITA = 36;
const SIN_ACENTO: Record<string, string> = { Ó: 'O', ó: 'o', í: 'i', Í: 'I', á: 'a', Á: 'A', é: 'e', É: 'E', ú: 'u', Ú: 'U', ñ: 'n' };

// Nanum Pen no trae letras con acento: la letra se escribe normal (misma fuente)
// y el acento se dibuja encima con un trazo.
function Palabra({ texto, style }: { texto: string; style: object }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {texto.split('').map((ch, i) => {
        const base = SIN_ACENTO[ch];
        if (!base) return <Text key={i} style={style}>{ch}</Text>;
        const mayus = ch === ch.toUpperCase();
        return (
          <View key={i}>
            <Text style={style}>{base}</Text>
            <Svg width={12} height={10} viewBox="0 0 12 10" style={{ position: 'absolute', left: mayus ? 9 : 5, top: mayus ? -3 : 3 }}>
              <Path d="M2 9 L10 1" stroke={colors.textoSuave} strokeWidth={2.6} strokeLinecap="butt" />
            </Svg>
          </View>
        );
      })}
    </View>
  );
}

// Mancha de marcatexto sin bordes redondos: lados rectos, un poco chueca e imperfecta.
function trazo(w: number, semilla: number) {
  const r = (i: number) => ((Math.sin(semilla * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1; // azar fijo por curso
  const arriba = [0.12, 0.3, 0.52, 0.74, 0.9].map((f, i) => `L${(w * f).toFixed(1)} ${(1 + r(i) * 4).toFixed(1)}`).join(' ');
  const abajo = [0.84, 0.62, 0.4, 0.18].map((f, i) => `L${(w * f).toFixed(1)} ${(14 + r(i + 7) * 5).toFixed(1)}`).join(' ');
  return `M0 ${(2 + r(20) * 3).toFixed(1)} ${arriba} L${w} ${(4 + r(21) * 3).toFixed(1)} L${(w - 2 - r(22) * 4).toFixed(1)} ${(15 + r(23) * 4).toFixed(1)} ${abajo} L${(1 + r(24) * 3).toFixed(1)} ${(12 + r(25) * 4).toFixed(1)} Z`;
}

// Opción de la encuesta: casilla medio chueca dibujada a mano. Al elegirla se dibuja la
// palomita y luego un marcatexto rosa transparente subraya el nombre del curso.
export function CursoOpcion({ titulo, elegido, onPress }: { titulo: string; elegido: boolean; onPress: () => void }) {
  const palomita = useRef(new Animated.Value(elegido ? 1 : 0)).current;
  const marca = useRef(new Animated.Value(elegido ? 1 : 0)).current;
  const [ancho, setAncho] = useState(0); // ancho de toda la fila: la mancha cubre casilla y texto
  const primera = useRef(true);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      if (elegido) return;
    }
    if (elegido) {
      palomita.setValue(0);
      marca.setValue(0);
      Animated.sequence([
        Animated.timing(palomita, { toValue: 1, duration: 280, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(marca, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(marca, { toValue: 0, duration: 160, useNativeDriver: false }),
        Animated.timing(palomita, { toValue: 0, duration: 160, useNativeDriver: false }),
      ]).start();
    }
  }, [elegido, palomita, marca]);

  const alMedir = (e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width);
  const dash = palomita.interpolate({ inputRange: [0, 1], outputRange: [LARGO_PALOMITA, 0] });

  return (
    <Pressable onPress={onPress} onLayout={alMedir} style={styles.fila} accessibilityRole="checkbox" accessibilityState={{ checked: elegido }}>
      {/* marcatexto rosa transparente por debajo (cubre la casilla y el nombre) */}
      <Animated.View style={[styles.marcatexto, { width: marca.interpolate({ inputRange: [0, 1], outputRange: [0, ancho + 8] }) }]} pointerEvents="none">
        <Svg width={ancho + 8} height={20} viewBox={`0 0 ${ancho + 8} 20`}>
          <Path d={trazo(ancho + 8, titulo.length)} fill="rgba(255, 120, 165, 0.38)" />
        </Svg>
      </Animated.View>
      <Svg width={34} height={34} viewBox="0 0 34 34">
        {/* casilla irregular */}
        <Path d="M5 6 C 11 3.5, 21 5, 28 4.5 C 29.5 11, 27 21, 28.5 28 C 20 29.5, 11 27, 4.5 29 C 3 21, 6 13, 5 6 Z" fill="none" stroke={colors.textoSuave} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
        <AnimatedPath d="M8 17 C 11 19.5, 13 22, 15 25 C 19 17, 24 11, 31 5" fill="none" stroke={colors.textoSuave} strokeWidth={3.4} strokeLinecap="butt" strokeLinejoin="miter" strokeDasharray={[LARGO_PALOMITA, LARGO_PALOMITA]} strokeDashoffset={dash as unknown as number} strokeOpacity={palomita.interpolate({ inputRange: [0, 0.06, 1], outputRange: [0, 1, 1] }) as unknown as number} />
      </Svg>
      <View style={styles.textoCaja}>
        <Palabra texto={titulo} style={styles.texto} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 5, paddingHorizontal: 6 },
  textoCaja: { justifyContent: 'center' },
  texto: { fontFamily: fuentes.cuerpo, fontSize: 34, lineHeight: 36, color: colors.textoSuave },
    marcatexto: {
    position: 'absolute',
    left: -4,
    bottom: 8,
    height: 20,
    overflow: 'hidden',
    transform: [{ rotate: '-1.8deg' }],
  },
});
