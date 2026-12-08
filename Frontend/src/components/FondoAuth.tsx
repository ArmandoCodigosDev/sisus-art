import { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors } from '@/styles/colors';

// Fondo de las pantallas de inicio: crema suave con un techo verde de borde ondulado,
// huellitas y puntos de colores. `alto` es hasta dónde baja el verde.
export const VERDE = '#A8E0B8';
export const VERDE_OSCURO = '#8CCFA2';

function Huella({ x, y, s = 1, color = '#FFFFFF', o = 0.45 }: { x: number; y: number; s?: number; color?: string; o?: number }) {
  return (
    <>
      <Ellipse cx={x} cy={y + 7 * s} rx={9 * s} ry={7.5 * s} fill={color} opacity={o} />
      <Circle cx={x - 11 * s} cy={y - 4 * s} r={3.8 * s} fill={color} opacity={o} />
      <Circle cx={x - 4 * s} cy={y - 10 * s} r={3.8 * s} fill={color} opacity={o} />
      <Circle cx={x + 4 * s} cy={y - 10 * s} r={3.8 * s} fill={color} opacity={o} />
      <Circle cx={x + 11 * s} cy={y - 4 * s} r={3.8 * s} fill={color} opacity={o} />
    </>
  );
}

export function FondoAuth({ alto, children }: { alto: number; children?: ReactNode }) {
  const { width: w } = useWindowDimensions();
  const onda = (h: number, a: number) =>
    `M0 0 L${w} 0 L${w} ${h} C${w * 0.82} ${h + a} ${w * 0.66} ${h - a} ${w * 0.5} ${h} S${w * 0.18} ${h + a} 0 ${h - a * 0.4} Z`;
  return (
    <View style={styles.raiz}>
      <Svg width={w} height={alto + 50} style={styles.svg}>
        <Path d={onda(alto + 14, 18)} fill={VERDE_OSCURO} />
        <Path d={onda(alto - 6, 22)} fill={VERDE} />
        <Huella x={w * 0.14} y={alto * 0.3} s={1.2} />
        <Huella x={w * 0.86} y={alto * 0.22} s={0.9} o={0.35} />
        <Huella x={w * 0.8} y={alto * 0.62} s={1.1} o={0.3} />
        <Circle cx={w * 0.3} cy={alto * 0.12} r={4} fill="#FFFFFF" opacity={0.6} />
        <Circle cx={w * 0.7} cy={alto * 0.4} r={3} fill="#FFFFFF" opacity={0.6} />
        <Circle cx={w * 0.08} cy={alto * 0.68} r={3} fill="#FFFFFF" opacity={0.5} />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#FAF6E1' },
  svg: { position: 'absolute', top: 0, left: 0 },
});
void colors;
