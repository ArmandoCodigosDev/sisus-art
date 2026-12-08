import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { consumirPapelPendiente, setPapelTapando } from '@/services/estadoPapel';

const nativo = Platform.OS !== 'web';

// El papel de carga está cerrado al entrar y se abre por la rasgadura.
// El papel espera a que `listo` sea true (imágenes y video de la pantalla ya cargados),
// con un máximo de 8 s para no quedarse atorado.
// Con `siempre` se abre en cada entrada (lección); sin él, solo si la pantalla
// anterior dejó el papel cerrado (p. ej. al volver de una lección).
export function AbrirPapel({ siempre = false, listo = true }: { siempre?: boolean; listo?: boolean }) {
  const [papel, setPapel] = useState(() => siempre || consumirPapelPendiente());
  const apertura = useRef(new Animated.Value(0)).current;
  const contenido = useRef(new Animated.Value(1)).current;
  const activo = useRef(papel); // sigue tapando solo mientras este papel esté en pantalla

  const [forzar, setForzar] = useState(false);
  const iniciado = useRef(false);

  // mientras el papel está en pantalla, el menú y el logo se quedan ocultos
  useEffect(() => {
    if (!papel) return;
    setPapelTapando(true);
    const tope = setTimeout(() => setForzar(true), 8000);
    return () => {
      clearTimeout(tope);
      if (activo.current) setPapelTapando(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // se abre cuando todo está listo
  useEffect(() => {
    if (!papel || iniciado.current || !(listo || forzar)) return;
    iniciado.current = true;
    Animated.sequence([
      Animated.delay(300),
      Animated.timing(contenido, { toValue: 0, duration: 180, useNativeDriver: nativo }),
      Animated.timing(apertura, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.cubic), useNativeDriver: nativo }),
    ]).start(() => {
      activo.current = false;
      setPapel(false);
      setPapelTapando(false);
    });
  }, [papel, listo, forzar, apertura, contenido]);

  if (!papel) return null;
  return (
    <PapelRasgado apertura={apertura}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: contenido }} pointerEvents="none">
        <ContenidoCarga />
      </Animated.View>
    </PapelRasgado>
  );
}
