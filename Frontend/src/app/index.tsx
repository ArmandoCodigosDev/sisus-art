import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AbrirPapel } from '@/components/AbrirPapel';
import { BotonMancha } from '@/components/BotonMancha';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { FondoPantalla } from '@/components/FondoPantalla';
import { Libreta } from '@/components/Libreta';
import { PapelCambio, PapelCambioRef } from '@/components/PapelCambio';
import { leccionesDe, objetivosDe, useContenido } from '@/services/contenido';
import { IMAGENES_APRENDE, precargar } from '@/services/precarga';
import { CURSOS, elegirUnidad, useSesion } from '@/services/sesion';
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
  // Aprende → pantalla de carga (cargando.tsx) → lección (leccion.tsx)
  const abrir = (id: number) => router.push({ pathname: '/cargando', params: { id: String(id) } } as never);
  const insets = useSafeAreaInsets();
  const [listo, setListo] = useState(false);
  useEffect(() => {
    precargar(IMAGENES_APRENDE).then(() => setListo(true));
  }, []);
  const sesion = useSesion();
  useContenido(); // se redibuja cuando llegan las lecciones de la API
  const unidad = sesion.unidad; // la unidad de la última lección vista queda seleccionada
  const lecciones = leccionesDe(sesion.curso, unidad + 1); // para Iniciar
  const objetivos = objetivosDe(sesion.curso, unidad + 1); // los sellos: 1 o 2 objetivos de la unidad
  const cambio = useRef<PapelCambioRef>(null);
  // al cambiar de unidad sale la pantalla de carga
  const cambiarUnidad = (n: number) => {
    if (n !== unidad) elegirUnidad(n);
  };
  if (!sesion.revisada || !sesion.activa) return null; // sin sesión, _layout manda a la bienvenida
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={verde} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 150 }]}>
        <Libreta pestanas={UNIDADES} activa={unidad} onSeleccionar={cambiarUnidad}>
          <View style={styles.contenido}>
          {objetivos.length === 0 && <Text style={styles.pronto}>{CURSOS.find((c) => c.id === sesion.curso)?.titulo}: esta unidad llegará pronto…</Text>}
          {objetivos.map((o) => (
            <View key={o.titulo + o.detalle} style={styles.leccion}>
              <Image source={sello} style={styles.sello} resizeMode="contain" />
              <View style={styles.textos}>
                <Text style={styles.titulo}>{o.titulo}</Text>
                <Text style={styles.cuerpo}>{o.detalle}</Text>
              </View>
            </View>
          ))}
          </View>
          {/* esquina inferior derecha de la libreta */}
          <BotonMancha texto="Iniciar" style={styles.boton} onPress={() => lecciones[0] && abrir(lecciones[0].id)} />
        </Libreta>
      </ScrollView>
      <AbrirPapel listo={listo} />
      <PapelCambio ref={cambio} />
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
  pronto: { fontFamily: fuentes.cuerpo, fontSize: 27, lineHeight: 28, color: '#8C8A76', textAlign: 'center', paddingHorizontal: '8%', marginTop: 40 },
  boton: { position: 'absolute', right: -6, bottom: -18 },
});
