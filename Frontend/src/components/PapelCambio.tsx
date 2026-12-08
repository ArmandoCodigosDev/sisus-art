import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { setPapelTapando } from '@/services/estadoPapel';

const nativo = Platform.OS !== 'web';

export type PapelCambioRef = { pasar: (cambio: () => void) => void };

// Pantalla de carga entre cambios (de unidad o de lección): el papel se cierra,
// se hace el cambio por debajo y el papel se abre cuando `listo` es true
// (máximo 6 s de espera).
export const PapelCambio = forwardRef<PapelCambioRef, { listo?: boolean }>(function PapelCambio({ listo = true }, ref) {
  const [visible, setVisible] = useState(false);
  const apertura = useRef(new Animated.Value(-1)).current;
  const contenido = useRef(new Animated.Value(1)).current;
  const ocupado = useRef(false);
  const listoRef = useRef(listo);
  listoRef.current = listo;

  useImperativeHandle(ref, () => ({
    pasar(cambio) {
      if (ocupado.current) return;
      ocupado.current = true;
      setPapelTapando(true);
      apertura.setValue(-1);
      contenido.setValue(1);
      setVisible(true);
      Animated.timing(apertura, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start(() => {
        setTimeout(() => {
          cambio();
          const t0 = Date.now();
          const esperar = setInterval(() => {
            if (!listoRef.current || Date.now() - t0 < 700) {
              if (Date.now() - t0 < 6000) return;
            }
            clearInterval(esperar);
            Animated.sequence([
              Animated.timing(contenido, { toValue: 0, duration: 180, useNativeDriver: nativo }),
              Animated.timing(apertura, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.cubic), useNativeDriver: nativo }),
            ]).start(() => {
              setVisible(false);
              setPapelTapando(false);
              ocupado.current = false;
            });
          }, 100);
        }, 700);
      });
    },
  }));

  if (!visible) return null;
  return (
    <PapelRasgado apertura={apertura}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: contenido }} pointerEvents="none">
        <ContenidoCarga />
      </Animated.View>
    </PapelRasgado>
  );
});
