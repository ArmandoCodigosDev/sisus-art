import { ReactNode, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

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

const CREMA = '#F2F0D7'; // color de la hoja
const OSCURO = '#CFCDB3'; // pestaña no seleccionada
const BORDE = 40; // radio de las esquinas de la pestaña (en px del PNG)
const FONDO_PESTANA = 150; // hasta dónde llega la pestaña (empieza la hoja)

type Props = {
  children: ReactNode;
  /** Pestañas: [{ numero: '1', texto: 'unidad' }, ...]. Sin pestañas usa LibretaSinP. */
  pestanas?: { numero: string; texto: string }[];
  /** Índice de la pestaña seleccionada. */
  activa?: number;
  /** Se llama con el índice al tocar una pestaña. */
  onSeleccionar?: (indice: number) => void;
  /** Pestañas que aún no se pueden abrir (se ven apagadas; al tocarlas igual avisa onSeleccionar). */
  bloqueadas?: boolean[];
};

// Libreta exportada de Figma. Sobre las pestañas del PNG se dibuja cada una
// otra vez: la seleccionada en el color de la hoja (crema) y las demás oscuras.
export function Libreta({ children, pestanas, activa = 0, onSeleccionar, bloqueadas }: Props) {
  const [ancho, setAncho] = useState(0);
  const k = ancho / ANCHO; // de px del PNG a px de pantalla
  return (
    <View style={styles.raiz} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
      <Image source={pestanas ? libreta : libretaSinP} style={StyleSheet.absoluteFill} resizeMode="contain" />
      {pestanas?.map((p, i) => {
        const sel = i === activa;
        const cerrada = !!bloqueadas?.[i];
        const margen = 3; // tapa el borde suave del PNG
        return (
          <Pressable
            key={p.numero}
            onPress={() => onSeleccionar?.(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel, disabled: cerrada }}
            style={[
              styles.pestana,
              {
                left: (PESTANAS[i].x0 - margen) * k,
                width: (PESTANAS[i].x1 - PESTANAS[i].x0 + margen * 2) * k,
                height: (sel ? FONDO_PESTANA + 6 : FONDO_PESTANA - 2) * k,
                borderTopLeftRadius: (BORDE + margen) * k,
                borderTopRightRadius: (BORDE + margen) * k,
                backgroundColor: sel ? CREMA : OSCURO,
              },
            ]}
          >
            <Text style={[styles.numero, sel && styles.activo, cerrada && styles.cerrada]}>{p.numero}</Text>
            <Text style={[styles.unidad, sel && styles.activo, cerrada && styles.cerrada]}>{p.texto}</Text>
          </Pressable>
        );
      })}
      <View style={styles.hoja}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { width: '84%', aspectRatio: ANCHO / ALTO, alignSelf: 'center' },
  hoja: { position: 'absolute', top: '19%', left: '15%', right: '7%', bottom: '9%' },
  pestana: { position: 'absolute', top: 0, alignItems: 'center', justifyContent: 'center', paddingBottom: '1%' },
  numero: { fontFamily: fuentes.pixel, fontSize: 36, lineHeight: 34, color: '#A9A78F' },
  unidad: { fontFamily: fuentes.pixel, fontSize: 17, lineHeight: 15, color: '#A9A78F' },
  activo: { color: '#B1AF9B' },
  cerrada: { opacity: 0.35 }, // unidad que todavía no se abre
});
