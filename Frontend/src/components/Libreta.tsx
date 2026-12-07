import { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { fuentes } from '@/styles/colors';

const libreta = require('@/assets/images/Libreta.png'); // con pestañas redondeadas
const libretaSinP = require('@/assets/images/LibretaSinP.png'); // sin pestañas
const ANCHO = 1105; // medidas del PNG exportado @3x
const ALTO = 1095;

// Posición de cada pestaña dentro del PNG (x inicial / final)
const PESTANAS = [
  { x0: 156, x1: 365 },
  { x0: 414, x1: 623 },
  { x0: 675, x1: 884 },
];

type Props = {
  children: ReactNode;
  /** Pestañas: [{ numero: '1', texto: 'unidad' }, ...]. Sin pestañas usa LibretaSinP. */
  pestanas?: { numero: string; texto: string }[];
  activa?: number;
};

// Libreta exportada de Figma. Las pestañas son parte del PNG; aquí solo se
// escribe encima su número y su texto en Micro 5. El contenido va sobre la hoja.
export function Libreta({ children, pestanas, activa = 0 }: Props) {
  return (
    <View style={styles.raiz}>
      <Image source={pestanas ? libreta : libretaSinP} style={StyleSheet.absoluteFill} resizeMode="contain" />
      {pestanas?.map((p, i) => (
        <View
          key={p.numero}
          pointerEvents="none"
          style={[
            styles.pestana,
            { left: `${(PESTANAS[i].x0 / ANCHO) * 100}%`, width: `${((PESTANAS[i].x1 - PESTANAS[i].x0) / ANCHO) * 100}%` },
          ]}
        >
          <Text style={[styles.numero, i === activa && styles.activo]}>{p.numero}</Text>
          <Text style={[styles.unidad, i === activa && styles.activo]}>{p.texto}</Text>
        </View>
      ))}
      <View style={styles.hoja}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '84%', aspectRatio: ANCHO / ALTO, alignSelf: 'center' },
  hoja: { position: 'absolute', top: '19%', left: '15%', right: '7%', bottom: '9%' },
  pestana: { position: 'absolute', top: '1%', height: '12%', alignItems: 'center', justifyContent: 'center' },
  numero: { fontFamily: fuentes.pixel, fontSize: 36, lineHeight: 34, color: '#A9A78F' },
  unidad: { fontFamily: fuentes.pixel, fontSize: 17, lineHeight: 15, color: '#A9A78F' },
  activo: { color: '#B1AF9B' },
});
