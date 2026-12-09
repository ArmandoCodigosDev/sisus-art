import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import { SvgXml } from 'react-native-svg';
import { iconAprende } from '@/assets/icons/iconos';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmarSalir } from '@/components/ConfirmarSalir';
import { BotonMancha } from '@/components/BotonMancha';
import { VideoYouTube } from '@/components/VideoYouTube';
import type { Leccion } from '@/data/lecciones';
import { getLecciones, leccionesDe, useContenido } from '@/services/contenido';
import { colors, fuentes } from '@/styles/colors';

const fondo = require('@/assets/images/fondo-beige.png');
const lineas = require('@/assets/images/lineas.png');
const flecha = require('@/assets/images/flecha.png');
const huella = require('@/assets/images/huella-beige.png');
const manchas = require('@/assets/images/manchas.png');
const sello = require('@/assets/images/sello-small.png');

function Reproductor({ leccion, onListo }: { leccion: Leccion; onListo?: () => void }) {
  const player = useVideoPlayer(leccion.youtubeId ? null : leccion.videoUrl, (p) => {
    p.loop = false;
  });
  useEffect(() => {
    if (!leccion.youtubeId) onListo?.(); // sin YouTube no hay nada que esperar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leccion.id]);
  if (leccion.youtubeId) return <VideoYouTube id={leccion.youtubeId} onListo={onListo} />;
  if (leccion.videoUrl) {
    return <VideoView player={player} style={styles.llenar} nativeControls fullscreenOptions={{ enable: true }} contentFit="contain" />;
  }
  return (
    <View style={styles.vacio}>
      <Image source={sello} style={styles.selloVacio} resizeMode="contain" />
      <Text style={styles.vacioTexto}>El video de esta lección llegará pronto</Text>
    </View>
  );
}

type Props = { leccion: Leccion; onVolver: () => void; onSeleccionar: (id: number) => void; onTerminar?: () => void; onVideoListo?: () => void; onIrAprende?: () => void };

// Pantalla de la lección (diseño de Figma "Android Compact - 21"), de arriba a abajo:
//   fondo beige punteado + líneas cosidas · flecha (volver) · título · video · descripción · Siguiente.
// A ella se llega desde /cargando (pantalla de carga) con un fundido.
export function VistaLeccion({ leccion, onVolver, onSeleccionar, onTerminar, onVideoListo, onIrAprende }: Props) {
  const insets = useSafeAreaInsets();
  useContenido();
  const [saliendo, setSaliendo] = useState(false);
  const lista = leccionesDe(leccion.curso, leccion.unidad); // solo las lecciones de esta unidad
  const indice = lista.findIndex((l) => l.id === leccion.id);
  const siguiente = lista[indice + 1];
  const totalUnidades = Math.max(...getLecciones().filter((l) => l.curso === leccion.curso).map((l) => l.unidad));

  return (
    <ImageBackground source={fondo} style={styles.raiz} resizeMode="cover">
      <Image source={lineas} style={styles.lineas} resizeMode="contain" pointerEvents="none" />
      <Image source={huella} style={styles.huella} resizeMode="contain" pointerEvents="none" />
      <Image source={manchas} style={styles.manchas} resizeMode="contain" pointerEvents="none" />

      {/* flecha: regresa a la pantalla anterior */}
      <View style={[styles.cabecera, { top: insets.top + 100 }]}>
        <Pressable onPress={onVolver} hitSlop={14} style={({ pressed }) => [pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel="Volver">
          <Image source={flecha} style={styles.flecha} resizeMode="contain" />
        </Pressable>
      </View>

      {/* icono de Aprende (fijo, a la altura de "Unidad X de N"): pide confirmar antes de salir */}
      {onIrAprende && (
        <Pressable onPress={() => setSaliendo(true)} hitSlop={10} style={({ pressed }) => [styles.iconoAprende, { top: insets.top + 100 + 64 }, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel="Volver a Aprende">
          <SvgXml xml={iconAprende} width={38} height={45} />
          <Text style={styles.volver}>Volver</Text>
        </Pressable>
      )}

      <ScrollView style={{ marginTop: insets.top + 100 + 68, marginBottom: insets.bottom + 154 }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.unidad}>{`Unidad ${leccion.unidad} de ${totalUnidades}`}</Text>
        <Text style={styles.titulo}>{leccion.titulo.replace(':', '')}</Text>
        <Text style={styles.subtitulo}>{leccion.detalle}</Text>

        <View style={styles.marco}>
          <View style={styles.pantalla}>
            <Reproductor key={leccion.id} leccion={leccion} onListo={onVideoListo} />
          </View>
        </View>

        {leccion.videosExtra?.map((v, i) => (
          <View key={v} style={[styles.marco, { marginTop: 14 }]}>
            <View style={styles.pantalla}>
              <VideoYouTube id={v} />
            </View>
          </View>
        ))}

        <Text style={styles.descripcion}>{leccion.descripcion}</Text>

      </ScrollView>
      {/* avance de la unidad, fijo abajo: puntitos y "1 de 3" debajo */}
      <View style={[styles.avanceCol, { bottom: insets.bottom + 106 }]}>
          <View style={styles.puntos}>
            {lista.map((l) => (
              <View key={l.id} style={[styles.punto, l.id === leccion.id && styles.puntoActivo]} />
            ))}
          </View>
          <Text style={styles.avance}>{`${indice + 1} de ${lista.length}`}</Text>
      </View>
      <View style={[styles.pie, { bottom: insets.bottom + 22 }]}>
        <BotonMancha
          texto={siguiente ? 'Siguiente' : 'Terminar'}
          tamanoTexto={34}
          style={styles.siguiente}
          onPress={() => (siguiente ? onSeleccionar(siguiente.id) : (onTerminar ?? onVolver)())}
        />
      </View>
      <ConfirmarSalir visible={saliendo} onCancelar={() => setSaliendo(false)} onConfirmar={() => { setSaliendo(false); onIrAprende?.(); }} titulo={'¿Seguro que quieres salir de la lección?'} texto={'Volverás al menú de Aprender.'} si={'Sí, salir'} />
    </ImageBackground>
  );
}

const GRIS = '#A5A38A';

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#E3E1C5' },
  llenar: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  lineas: { position: 'absolute', top: 28, left: '24%', width: '80%', aspectRatio: 332 / 205 },
  huella: { position: 'absolute', right: -6, bottom: 150, width: 190, aspectRatio: 249 / 166 },
  manchas: { position: 'absolute', left: 6, bottom: 215, width: 32, height: 52 },
  scroll: { paddingBottom: 24 },
  cabecera: { position: 'absolute', left: 26, right: 26, zIndex: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  unidad: { fontFamily: fuentes.pixel, fontSize: 20, lineHeight: 22, color: colors.cafe, marginLeft: 26, marginRight: 84, marginBottom: 2 },
  aAprender: { width: 140, height: 54 },
  flecha: { width: 52, height: 50 },
  titulo: { fontFamily: fuentes.titulo, fontSize: 24, lineHeight: 28, color: GRIS, marginLeft: 26, marginRight: 84 },
  subtitulo: { fontFamily: fuentes.cuerpo, fontSize: 26, lineHeight: 26, color: GRIS, marginLeft: 26, marginRight: 84, marginBottom: 12 },
  marco: { marginHorizontal: 20, padding: 6, borderRadius: 18, backgroundColor: colors.crema, shadowColor: '#7A6A55', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  pantalla: { aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#3A2E22' },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.crema },
  selloVacio: { width: 54, height: 52, opacity: 0.8 },
  vacioTexto: { fontFamily: fuentes.cuerpo, fontSize: 22, color: colors.textoSuave, marginTop: 4 },
  descripcion: { fontFamily: fuentes.cuerpo, fontSize: 26, lineHeight: 26, color: GRIS, marginHorizontal: 26, marginTop: 16 },
  iconoAprende: { position: 'absolute', right: 24, zIndex: 10, alignItems: 'center' },
  volver: { fontFamily: fuentes.cuerpo, fontSize: 22, lineHeight: 22, color: GRIS, marginTop: 2 },
  pie: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  avanceCol: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  puntos: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  punto: { width: 11, height: 11, borderRadius: 6, backgroundColor: '#D3D1B8' },
  puntoActivo: { backgroundColor: colors.cafe },
  avance: { fontFamily: fuentes.pixel, fontSize: 18, lineHeight: 18, color: GRIS, marginTop: 4 },
  siguiente: { width: 190, height: 74 },
});
