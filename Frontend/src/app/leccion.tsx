import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { AbrirPapel } from '@/components/AbrirPapel';
import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { VistaLeccion } from '@/components/VistaLeccion';
import { LECCIONES } from '@/data/lecciones';
import { setPapelPendiente, setPapelTapando } from '@/services/estadoPapel';
import { IMAGENES_LECCION, precargar } from '@/services/precarga';

const nativo = Platform.OS !== 'web';

// Ruta: /leccion?id=1  (a ella se llega desde /cargando).
// Al entrar el papel se abre por la rasgadura; al volver, el papel se cierra
// otra vez (carga) y Aprende lo abre.
function Contenido() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const leccion = LECCIONES.find((l) => String(l.id) === id) ?? LECCIONES[0];

  const [cerrando, setCerrando] = useState(false);
  // el papel se abre cuando las imágenes y el video ya están cargados
  const [imagenes, setImagenes] = useState(false);
  const [video, setVideo] = useState(false);
  useEffect(() => {
    precargar(IMAGENES_LECCION).then(() => setImagenes(true));
  }, []);
  const apertura = useRef(new Animated.Value(-1)).current;

  // cierra el papel (carga) y regresa a Aprende
  const salir = () => {
    if (cerrando) return;
    setPapelTapando(true);
    setPapelPendiente(true);
    setCerrando(true);
    Animated.timing(apertura, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start(() => {
      setTimeout(() => router.navigate('/'), 1200);
    });
  };

  // la flecha: en la lección 2 regresa a la 1; en la 1 sale a Aprende con la pantalla de carga
  const indice = LECCIONES.findIndex((l) => l.id === leccion.id);
  const volver = () => {
    if (indice > 0) router.setParams({ id: String(LECCIONES[indice - 1].id) });
    else salir();
  };

  return (
    <View style={styles.raiz}>
      <VistaLeccion leccion={leccion} onVolver={volver} onTerminar={salir} onVideoListo={() => setVideo(true)} onSeleccionar={(nuevo) => router.setParams({ id: String(nuevo) })} />
      {cerrando ? (
        <PapelRasgado apertura={apertura}>
          <ContenidoCarga />
        </PapelRasgado>
      ) : (
        <AbrirPapel siempre listo={imagenes && video} />
      )}
    </View>
  );
}

export default function Leccion() {
  return (
    <SoloEnfocada>
      <Contenido />
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({ raiz: { flex: 1 } });
