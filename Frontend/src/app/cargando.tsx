import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { buscarLeccion } from '@/services/contenido';
import { setPapelPendiente, setPapelTapando } from '@/services/estadoPapel';
import { limpiarProgreso } from '@/services/progreso';
import { cerrarSesionLocal } from '@/services/sesion';
import { IMAGENES_APRENDE, IMAGENES_LECCION, precargar } from '@/services/precarga';

const nativo = Platform.OS !== 'web';

// Carga antes de la lección: las dos mitades de un papel arrugado entran desde
// arriba y abajo y se juntan en la rasgadura; sobre el papel Mamá prepara la lección.
// Al terminar pasa a /leccion, donde el papel se abre por la rasgadura.
function Carga({ id, destino }: { id: string; destino?: string }) {
  const router = useRouter();
  const leccion = buscarLeccion(id);
  const apertura = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    setPapelTapando(true);
    precargar(destino === 'inicio' ? IMAGENES_APRENDE : IMAGENES_LECCION); // se van calentando mientras gira la rueda
    Animated.timing(apertura, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start();
  }, [apertura]);

  const irALeccion = () => {
    if (destino === 'salir') {
      limpiarProgreso(); // el avance es de cada alumno
      cerrarSesionLocal();
      setPapelPendiente(true); // la bienvenida abre el papel al entrar
      router.replace('/bienvenida' as never);
      return;
    }
    if (destino === 'inicio') {
      setPapelPendiente(true); // Aprende abre el papel al entrar
      router.replace('/' as never);
      return;
    }
    router.replace({ pathname: '/leccion', params: { id: String(leccion.id) } } as never);
  };

  return (
    <View style={styles.raiz}>
      <PapelRasgado apertura={apertura}>
        <ContenidoCarga onTerminar={irALeccion} />
      </PapelRasgado>
    </View>
  );
}

export default function Cargando() {
  const { id, destino } = useLocalSearchParams<{ id?: string; destino?: string }>();
  return (
    <SoloEnfocada>
      <Carga id={id ?? '1'} destino={destino} />
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({ raiz: { flex: 1 } });
