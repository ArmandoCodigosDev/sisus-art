import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonMancha } from '@/components/BotonMancha';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { FondoPantalla } from '@/components/FondoPantalla';
import { Libreta } from '@/components/Libreta';
import { LECCIONES } from '@/data/lecciones';
import { fuentes } from '@/styles/colors';

const verde = require('@/assets/images/fondo-verde.png');
const sello = require('@/assets/images/sello-small.png');

const UNIDADES = [
  { numero: '1', texto: 'unidad' },
  { numero: '2', texto: 'unidad' },
  { numero: '3', texto: 'unidad' },
];

export default function Inicio() {
  const router = useRouter();
  // la lección es una pantalla aparte (src/app/leccion.tsx) con su botón de regresar
  const abrir = (id: number) => router.push({ pathname: '/leccion', params: { id: String(id) } } as never);
  const insets = useSafeAreaInsets();
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={verde} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 150 }]}>
        <Libreta pestanas={UNIDADES}>
          <View style={styles.contenido}>
          {LECCIONES.map((l) => (
            <Pressable key={l.id} style={styles.leccion} onPress={() => abrir(l.id)}>
              <Image source={sello} style={styles.sello} resizeMode="contain" />
              <View style={styles.textos}>
                <Text style={styles.titulo}>{l.titulo}</Text>
                <Text style={styles.cuerpo}>{l.detalle}</Text>
              </View>
            </Pressable>
          ))}
          </View>
          {/* esquina inferior derecha de la libreta */}
          <BotonMancha texto="Iniciar" style={styles.boton} onPress={() => abrir(LECCIONES[0].id)} />
        </Libreta>
      </ScrollView>
    </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  scroll: { paddingBottom: 160 },
  contenido: { paddingTop: 14 },
  leccion: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingLeft: '3%' },
  sello: { width: '27%', aspectRatio: 1 },
  textos: { flex: 1, marginLeft: '5%' },
  titulo: { fontFamily: fuentes.titulo, fontSize: 22, lineHeight: 24, color: '#B3B19A', textAlign: 'left' },
  cuerpo: { fontFamily: fuentes.cuerpo, fontSize: 27, lineHeight: 26, color: '#8C8A76', textAlign: 'left' },
  boton: { position: 'absolute', right: -6, bottom: -18 },
});
