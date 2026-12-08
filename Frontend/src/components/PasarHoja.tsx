import { forwardRef, memo, useImperativeHandle, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const nativo = Platform.OS !== 'web';
const BORDE = 60; // ancho de los bordes irregulares

export type PasarHojaRef = { pasar: (cambio: () => void, atras?: boolean) => void };

// Franja irregular (bordes chuecos, como pasada de marcatexto) de ancho `ancho` y alto `alto`.
function trazo(ancho: number, alto: number, semilla: number) {
  const paso = 46;
  const onda = (i: number, k: number) => 14 + 22 * Math.abs(Math.sin(i * 2.3 + semilla + k));
  let izq = '';
  let der = '';
  const n = Math.ceil(alto / paso);
  for (let i = 0; i <= n; i++) {
    const y = Math.min(i * paso, alto);
    izq += `${i ? 'L' : 'M'}${onda(i, 0).toFixed(1)} ${y} `;
  }
  for (let i = n; i >= 0; i--) {
    const y = Math.min(i * paso, alto);
    der += `L${(ancho - onda(i, 5)).toFixed(1)} ${y} `;
  }
  return izq + der + 'Z';
}

const Franja = memo(function Franja({ ancho, alto, color, semilla, opacity = 1 }: { ancho: number; alto: number; color: string; semilla: number; opacity?: number }) {
  return (
    <Svg width={ancho} height={alto} style={StyleSheet.absoluteFill}>
      <Path d={trazo(ancho, alto, semilla)} fill={color} fillOpacity={opacity} stroke={color} strokeWidth={10} strokeLinejoin="round" strokeOpacity={opacity} />
    </Svg>
  );
});

// Transición entre lecciones de una misma unidad: una pasada de marcatexto rosa con papel
// crema cruza la pantalla, se hace el cambio por debajo y la franja sigue de largo.
export const PasarHoja = forwardRef<PasarHojaRef>(function PasarHoja(_, ref) {
  const { width: W, height: HV } = useWindowDimensions();
  const [medido, setMedido] = useState(0); // alto real del contenedor (puede ser mayor que el de la ventana)
  const H = Math.max(HV, medido) + 120; // de sobra: nunca queda hueco arriba ni abajo
  const [visible, setVisible] = useState(false);
  const [atras, setAtras] = useState(false);
  const x = useRef(new Animated.Value(0)).current;
  const ocupado = useRef(false);
  const ancho = W + BORDE * 2;
  const extra = 44; // lo que asoma el rosa por cada lado

  useImperativeHandle(ref, () => ({
    pasar(cambio, ret = false) {
      if (ocupado.current) return;
      ocupado.current = true;
      setAtras(ret);
      const dir = ret ? -1 : 1;
      const fuera = -(ancho + extra * 2);
      const entra = dir > 0 ? W : fuera;
      const sale = dir > 0 ? fuera : W;
      x.setValue(entra);
      setVisible(true);
      Animated.timing(x, { toValue: -100, duration: 520, easing: Easing.inOut(Easing.cubic), useNativeDriver: nativo }).start(() => {
        cambio();
        setTimeout(() => {
          Animated.timing(x, { toValue: sale, duration: 560, easing: Easing.inOut(Easing.cubic), useNativeDriver: nativo }).start(() => {
            setVisible(false);
            ocupado.current = false;
          });
        }, 220);
      });
    },
  }));

  if (!visible) return null;
  void atras;
  return (
    <View style={styles.medidor} pointerEvents="box-none" onLayout={(e) => setMedido(e.nativeEvent.layout.height)}>
    <Animated.View pointerEvents="auto" style={[styles.capa, { width: ancho + extra * 2, height: H, transform: [{ translateX: x }] }]}>
      {/* rosa debajo (asoma por los bordes) y papel crema encima */}
      <Franja ancho={ancho + extra * 2} alto={H} color="#F4A9BF" semilla={1.3} opacity={0.9} />
      <View style={{ position: 'absolute', left: extra, top: 0, width: ancho, height: H }}>
        <Franja ancho={ancho} alto={H} color="#F2F0D7" semilla={4.1} />
      </View>
    </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  medidor: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60, elevation: 60 },
  capa: { position: 'absolute', top: -60, left: 0, zIndex: 60, elevation: 60 },
});
