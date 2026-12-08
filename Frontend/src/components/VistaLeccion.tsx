import { useVideoPlayer, VideoView } from 'expo-video';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonMancha } from '@/components/BotonMancha';
import { FondoPantalla } from '@/components/FondoPantalla';
import { Libreta } from '@/components/Libreta';
import { LECCIONES } from '@/data/lecciones';
import type { Leccion } from '@/data/lecciones';
import { colors, fuentes } from '@/styles/colors';

const madera = require('@/assets/images/fondo-cafe.png');
const verde = require('@/assets/images/fondo-verde.png');
const sello = require('@/assets/images/sello-small.png');

// Marco del video: madera + papel crema, como la libreta.
function MarcoVideo({ url }: { url: string | null }) {
  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
  });
  return (
    <View style={styles.marco}>
      <View style={styles.papel}>
        <View style={styles.pantalla}>
          {url ? (
            <VideoView player={player} style={styles.video} nativeControls fullscreenOptions={{ enable: true }} contentFit="contain" />
          ) : (
            <View style={styles.vacio}>
              <Image source={sello} style={styles.selloVacio} resizeMode="contain" />
              <Text style={styles.vacioTexto}>El video de esta lección llegará pronto</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

type Props = { leccion: Leccion; onVolver: () => void; onSeleccionar: (id: number) => void };

// Pantalla de la lección. Estructura (de arriba hacia abajo):
//   1. barra:    botón "Volver" (papel crema) + avance "1 de 2"
//   2. título:   unidad, nombre y resumen de la lección
//   3. video:    marco de madera con papel crema
//   4. libreta:  "Lo que aprenderás" + botón Siguiente / Terminar
export function VistaLeccion({ leccion, onVolver, onSeleccionar }: Props) {
  const insets = useSafeAreaInsets();
  const indice = LECCIONES.findIndex((l) => l.id === leccion.id);
  const siguiente = LECCIONES[indice + 1];

  return (
    // fondo propio de madera: esta pantalla va completa y no deja ver lo de abajo
    <ImageBackground source={madera} style={styles.raiz} resizeMode="cover">
      <FondoPantalla fuente={verde} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 118 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.barra}>
          <Pressable onPress={onVolver} style={({ pressed }) => [styles.volver, pressed && { opacity: 0.8 }]} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
            <Text style={styles.volverTexto}>‹ Volver</Text>
          </Pressable>
        </View>

        <View style={styles.filaUnidad}>
          <Text style={styles.unidad}>{`${leccion.unidad} unidad`}</Text>
          <View style={styles.avance}>
            {LECCIONES.map((l) => (
              <View key={l.id} style={[styles.punto, l.id === leccion.id && styles.puntoActivo]} />
            ))}
            <Text style={styles.avanceTexto}>{`${indice + 1} de ${LECCIONES.length}`}</Text>
          </View>
        </View>
        <Text style={styles.titulo}>{leccion.titulo}</Text>
        <Text style={styles.subtitulo}>{leccion.detalle}</Text>

        <MarcoVideo key={leccion.id} url={leccion.videoUrl} />

        <Libreta>
          <Text style={styles.libretaTitulo}>Lo que aprenderás</Text>
          <Text style={styles.libretaTexto}>{leccion.descripcion}</Text>
          <BotonMancha
            texto={siguiente ? 'Siguiente' : 'Terminar'}
            tamanoTexto={36}
            style={styles.siguiente}
            onPress={() => (siguiente ? onSeleccionar(siguiente.id) : onVolver())}
          />
        </Libreta>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#E0BE8E' },
  scroll: { paddingBottom: 250 },
  barra: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 10 },
  filaUnidad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginRight: 22 },
  volver: { backgroundColor: colors.crema, borderRadius: 18, borderWidth: 2, borderColor: colors.tan, paddingHorizontal: 14, paddingVertical: 2 },
  volverTexto: { fontFamily: fuentes.cuerpo, fontSize: 26, lineHeight: 30, color: colors.cafe },
  avance: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.crema, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4 },
  punto: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.tan },
  puntoActivo: { backgroundColor: colors.cafe },
  avanceTexto: { fontFamily: fuentes.pixel, fontSize: 18, lineHeight: 18, color: colors.cafe, marginLeft: 2 },
  unidad: { fontFamily: fuentes.pixel, fontSize: 20, color: colors.cafe, marginLeft: 26 },
  titulo: { fontFamily: fuentes.titulo, fontSize: 26, lineHeight: 30, color: colors.cafeOscuro, marginLeft: 26 },
  subtitulo: { fontFamily: fuentes.cuerpo, fontSize: 26, lineHeight: 26, color: colors.cafeOscuro, marginLeft: 26, marginBottom: 12 },
  marco: { marginHorizontal: 22, backgroundColor: '#A98B65', borderRadius: 24, padding: 7, transform: [{ rotate: '-1deg' }], marginBottom: 18 },
  papel: { backgroundColor: colors.crema, borderRadius: 18, padding: 7 },
  pantalla: { aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: '#3A2E22' },
  video: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  vacio: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.crema },
  selloVacio: { width: 54, height: 52, opacity: 0.8 },
  vacioTexto: { fontFamily: fuentes.cuerpo, fontSize: 22, color: colors.textoSuave, marginTop: 4 },
  libretaTitulo: { fontFamily: fuentes.titulo, fontSize: 20, lineHeight: 24, color: '#B3B19A' },
  libretaTexto: { fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 25, color: '#8C8A76' },
  siguiente: { position: 'absolute', right: -6, bottom: -14, width: 190, height: 74 },
});
