import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { AbrirPapel } from '@/components/AbrirPapel';
import { ContenidoCarga } from '@/components/ContenidoCarga';
import { PapelRasgado } from '@/components/PapelRasgado';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { VistaLeccion } from '@/components/VistaLeccion';
import { PasarHoja, PasarHojaRef } from '@/components/PasarHoja';
import { PapelCambio, PapelCambioRef } from '@/components/PapelCambio';
import { buscarLeccion, getLecciones, leccionesDe, useContenido } from '@/services/contenido';
import { estaAbierta, marcarVista, siguientePendiente, useProgreso } from '@/services/progreso';
import { elegirUnidad } from '@/services/sesion';
import { setPapelPendiente, setPapelTapando } from '@/services/estadoPapel';
import { IMAGENES_LECCION, precargar } from '@/services/precarga';

const nativo = Platform.OS !== 'web';

// Ruta: /leccion?id=1  (a ella se llega desde /cargando).
// Al entrar el papel se abre por la rasgadura; al volver, el papel se cierra
// otra vez (carga) y Aprende lo abre.
function Contenido() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  useContenido(); // se redibuja cuando llegan las lecciones de la API
  const progreso = useProgreso();
  const leccion = buscarLeccion(id);

  // No se puede saltar: si la lección todavía no se abre, se va a la que le toca.
  useEffect(() => {
    if (!progreso.cargado || estaAbierta(leccion)) return;
    const toca = siguientePendiente(leccion.curso);
    if (toca && toca.id !== leccion.id) router.setParams({ id: String(toca.id) });
  }, [progreso.cargado, leccion, router]);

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
  const lista = leccionesDe(leccion.curso, leccion.unidad);
  const indice = lista.findIndex((l) => l.id === leccion.id);
  useEffect(() => {
    elegirUnidad(leccion.unidad - 1); // al salir, Aprende muestra la pestaña de esta unidad
  }, [leccion.unidad]);
  const cambio = useRef<PapelCambioRef>(null);
  const hoja = useRef<PasarHojaRef>(null);
  // pasar a otra lección: dentro de la misma unidad es directo; al cambiar de unidad sale la pantalla de carga
  const irA = (nuevo: number) => {
    const destino = getLecciones().find((l) => l.id === nuevo);
    if (destino && destino.unidad === leccion.unidad) {
      // misma unidad: se voltea una hoja de libreta
      hoja.current?.pasar(() => router.setParams({ id: String(nuevo) }), destino.id < leccion.id);
      return;
    }
    cambio.current?.pasar(() => {
      setVideo(false);
      router.setParams({ id: String(nuevo) });
    });
  };
  // al terminar la unidad pasa a la primera lección de la siguiente (con carga); en la última unidad sale a Aprende
  const terminar = () => {
    const sig = leccionesDe(leccion.curso, leccion.unidad + 1)[0];
    if (sig) irA(sig.id);
    else salir();
  };
  const volver = () => {
    if (indice > 0) irA(lista[indice - 1].id);
    else salir();
  };

  return (
    <View style={styles.raiz}>
      <VistaLeccion
        leccion={leccion}
        onVolver={volver}
        // Siguiente / Terminar: la lección cuenta como vista y se guarda en la base de datos
        onTerminar={() => {
          marcarVista(leccion.id);
          terminar();
        }}
        onVideoListo={() => setVideo(true)}
        onSeleccionar={(sig) => {
          marcarVista(leccion.id);
          irA(sig);
        }}
        onIrAprende={salir}
      />
      <PapelCambio ref={cambio} listo={video} />
      <PasarHoja ref={hoja} />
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
