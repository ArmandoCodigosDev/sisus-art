import Svg, { Circle, Ellipse, G, Path, Polygon, Text as SvgText } from 'react-native-svg';

import { colors, fuentes } from '@/styles/colors';

// Mamá, la gatita dormilona (ilustración en vectores con los colores de la app).
export function GatoMama({ ancho = 200 }: { ancho?: number }) {
  const cafe = colors.cafe;
  const rosa = '#E8A9A0';
  return (
    <Svg width={ancho} height={(ancho * 160) / 200} viewBox="0 0 200 160">
      {/* orejas */}
      <Polygon points="30,70 38,12 82,42" fill={colors.crema} stroke={cafe} strokeWidth={5} strokeLinejoin="round" />
      <Polygon points="170,70 162,12 118,42" fill={colors.crema} stroke={cafe} strokeWidth={5} strokeLinejoin="round" />
      <Polygon points="42,52 44,30 62,43" fill={rosa} />
      <Polygon points="158,52 156,30 138,43" fill={rosa} />
      {/* cabeza */}
      <Ellipse cx={100} cy={92} rx={78} ry={58} fill={colors.crema} stroke={cafe} strokeWidth={5} />
      {/* manchita en la frente */}
      <Path d="M88 40 Q100 56 112 40" fill="none" stroke={colors.mancha} strokeWidth={5} strokeLinecap="round" />
      {/* ojos dormidos */}
      <Path d="M52 92 Q66 106 80 92" fill="none" stroke={cafe} strokeWidth={5} strokeLinecap="round" />
      <Path d="M120 92 Q134 106 148 92" fill="none" stroke={cafe} strokeWidth={5} strokeLinecap="round" />
      {/* mejillas */}
      <Ellipse cx={50} cy={112} rx={13} ry={8} fill={rosa} opacity={0.55} />
      <Ellipse cx={150} cy={112} rx={13} ry={8} fill={rosa} opacity={0.55} />
      {/* nariz y boquita */}
      <Path d="M93 106 Q100 104 107 106 Q104 114 100 114 Q96 114 93 106 Z" fill={rosa} stroke={cafe} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M100 114 Q100 124 90 124 M100 114 Q100 124 110 124" fill="none" stroke={cafe} strokeWidth={4} strokeLinecap="round" />
      {/* bigotes */}
      <G stroke={cafe} strokeWidth={3} strokeLinecap="round" opacity={0.7}>
        <Path d="M22 104 L44 108" />
        <Path d="M22 120 L44 116" />
        <Path d="M178 104 L156 108" />
        <Path d="M178 120 L156 116" />
      </G>
      {/* zzz */}
      <SvgText x={166} y={34} fontSize={20} fontFamily={fuentes.pixel} fill={cafe}>z</SvgText>
      <SvgText x={178} y={20} fontSize={14} fontFamily={fuentes.pixel} fill={colors.mancha}>z</SvgText>
      <Circle cx={100} cy={92} r={0} />
    </Svg>
  );
}
