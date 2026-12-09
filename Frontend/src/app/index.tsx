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
import { estaAbierta, estaVista, unidadAbierta, unidadActual, useProgreso } from '@/services/progreso';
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
  const progreso = useProgreso(); // lecciones vistas (de la API)
  const unidad = sesion.unidad; // la unidad de la última lección vista queda seleccionada
  const lecciones = leccionesDe(sesion.curso, unidad + 1); // para Iniciar
  const objetivos = objetivosDe(sesion.curso, unidad + 1); // los sellos: 1 o 2 objetivos de la unidad
  const cambio = useRef<PapelCambioRef>(null);

  // Al iniciar sesión (o cambiar de curso) la libreta abre en la unidad donde va el alumno.
  useEffect(() => {
    if (progreso.cargado) elegirUnidad(unidadActual(sesion.curso) - 1);
  }, [progreso.cargado, sesion.curso]);

  // No se puede saltar unidades: las que aún no se abren se ven apagadas y avisan.
  const bloqueadas = UNIDADES.map((_, i) => !unidadAbierta(sesion.curso, i + 1));
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(''), 2600);
    return () => clearTimeout(t);
  }, [aviso]);
  const cambiarUnidad = (n: number) => {
    if (bloqueadas[n]) {
      setAviso(`Primero termina la unidad ${unidadActual(sesion.curso)}`);
      return;
    }
    if (n !== unidad) elegirUnidad(n);
  };

  // Iniciar abre la primera lección que falta en esta unidad; si ya vio todas, la primera (repaso).
  const vistas = lecciones.filter((l) => estaVista(l.id)).length;
  const destino = lecciones.find((l) => !estaVista(l.id) && estaAbierta(l)) ?? lecciones[0];
  const textoBoton = lecciones.length > 0 && vistas === lecciones.length ? 'Repasar' : vistas > 0 ? 'Seguir' : 'Iniciar';
  if (!sesion.revisada || !sesion.activa) return null; // sin sesión, _layout manda a la bienvenida
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={verde} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 150 }]}>
        <Libreta pestanas={UNIDADES} activa={unidad} onSeleccionar={cambiarUnidad} bloqueadas={bloqueadas}>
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
          <BotonMancha texto={textoBoton} style={styles.boton} onPress={() => destino && abrir(destino.id)} />
        </Libreta>
        {/* debajo de la libreta: el aviso de unidad cerrada o, si no hay, cuánto lleva de la unidad */}
        {aviso !== '' ? (
          <Text style={styles.aviso}>{aviso}</Text>
        ) : (
          lecciones.length > 0 && <Text style={styles.avance}>{`Llevas ${vistas} de ${lecciones.length} lecciones`}</Text>
        )}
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
  avance: { fontFamily: fuentes.pixel, fontSize: 20, lineHeight: 22, color: '#5E4630', opacity: 0.7, textAlign: 'center', marginTop: 28 },
  aviso: { fontFamily: fuentes.cuerpo, fontSize: 26, lineHeight: 28, color: '#5E4630', textAlign: 'center', marginTop: 28, paddingHorizontal: '10%' },
});
