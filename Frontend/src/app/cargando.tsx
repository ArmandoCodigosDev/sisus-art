import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { LECCIONES } from '@/data/lecciones';
import { setPapelTapando } from '@/services/estadoPapel';
import { IMAGENES_LECCION, precargar } from '@/services/precarga';

const nativo = Platform.OS !== 'web';

// Carga antes de la lección: las dos mitades de un papel arrugado entran desde
// arriba y abajo y se juntan en la rasgadura; sobre el papel Mamá prepara la lección.
// Al terminar pasa a /leccion, donde el papel se abre por la rasgadura.
function Carga({ id }: { id: string }) {
  const router = useRouter();
  const leccion = LECCIONES.find((l) => String(l.id) === id) ?? LECCIONES[0];
  const apertura = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    setPapelTapando(true);
    precargar(IMAGENES_LECCION); // se van calentando mientras gira la rueda
    Animated.timing(apertura, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start();
  }, [apertura]);

  const irALeccion = () => router.replace({ pathname: '/leccion', params: { id: String(leccion.id) } } as never);

  return (
    <View style={styles.raiz}>
      <PapelRasgado apertura={apertura}>
        <ContenidoCarga onTerminar={irALeccion} />
      </PapelRasgado>
    </View>
  );
}

export default function Cargando() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <SoloEnfocada>
      <Carga id={id ?? '1'} />
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({ raiz: { flex: 1 } });
