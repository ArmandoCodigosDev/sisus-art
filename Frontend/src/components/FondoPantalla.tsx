import { ReactNode, useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, useWindowDimensions, View } from 'react-native';

type Props = {
  fuente: ImageSourcePropType;
  /** 'forma': el PNG ya trae la diagonal (verde, azul). 'rotado': PNG rectangular (blanco) que se inclina por código. */
  modo?: 'forma' | 'rotado';
};

// Fondo de color de la pantalla. La madera la pone el _layout.
export function FondoPantalla({ fuente, modo = 'forma' }: Props) {
  if (modo === 'rotado') {
    return (
      <View style={styles.contenedor} pointerEvents="none">
        <View style={styles.franja}>
          <Image source={fuente} style={styles.rellenar} resizeMode="cover" />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.contenedor} pointerEvents="none">
      <Image source={fuente} style={styles.imagen} resizeMode="stretch" />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  contraGiro: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', transform: [{ rotate: '5deg' }] },
  rellenar: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  imagen: { position: 'absolute', left: 0, right: 0, top: '9%', height: '66%', width: '100%' },
  franja: {
    position: 'absolute',
    left: -120,
    right: -120,
    top: '12%',
    height: '58%',
    overflow: 'hidden',
    transform: [{ rotate: '-5deg' }],
  },
});

// Recorta a sus hijos con la misma franja inclinada del fondo 'rotado' (blanco).
// Los hijos se dibujan sin inclinar (coordenadas de pantalla) y lo que sobresale
// de la franja se corta: así el pasto queda al ras de la madera sin tocarla.
// Dentro, `left: 120` equivale al borde izquierdo de la pantalla y `top: 0` al borde superior de la franja.
export function RecorteInclinado({ children }: { children: ReactNode }) {
  return (
    <View style={styles.contenedor} pointerEvents="box-none">
      <View style={styles.franja} pointerEvents="box-none">
        <View style={styles.contraGiro} pointerEvents="box-none">
          {children}
        </View>
      </View>
    </View>
  );
}

// Recorta a sus hijos con el borde inferior diagonal del fondo 'forma' blanco
// (fondo-blancoC.png). Lo que sobresale por debajo de ese borde se corta.
// Los hijos se colocan con `p(x, y)`: x, y en pixeles de pantalla.
const BORDE_IZQ = 1646 / 1653; // borde inferior del PNG, en fracción de su alto
const BORDE_DER = 1385 / 1653;
export function RecorteForma({ children }: { children: (p: (x: number, y: number) => { left: number; top: number }) => ReactNode }) {
  // medidas reales del área (no de la ventana): así coincide con el fondo en cualquier teléfono
  const ventana = useWindowDimensions();
  const [medida, setMedida] = useState({ width: ventana.width, height: ventana.height });
  const { width: W, height: H } = medida;
  const AJUSTE = 4; // px extra hacia abajo para que el pasto toque la madera
  const yIzq = 0.09 * H + 0.66 * H * BORDE_IZQ + AJUSTE;
  const yDer = 0.09 * H + 0.66 * H * BORDE_DER + AJUSTE;
  const grados = (Math.atan2(yIzq - yDer, W) * 180) / Math.PI;
  const cy = (yIzq + yDer) / 2; // la caja gira sobre el centro de su borde inferior
  const margen = 160;
  const ancho = W + margen * 2;
  const alto = H;
  const origen = { x: -margen, y: cy - alto };
  const p = (x: number, y: number) => ({ left: x - origen.x, top: y - origen.y });
  return (
    <View style={styles.contenedor} pointerEvents="box-none" onLayout={(e) => setMedida({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', left: origen.x, top: origen.y, width: ancho, height: alto, overflow: 'hidden', transformOrigin: '50% 100%', transform: [{ rotate: `-${grados}deg` }] }}
      >
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top: 0, width: ancho, height: alto, transformOrigin: '50% 100%', transform: [{ rotate: `${grados}deg` }] }}>
          {children(p)}
        </View>
      </View>
    </View>
  );
}
