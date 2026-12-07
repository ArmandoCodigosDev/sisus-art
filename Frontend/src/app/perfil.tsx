import { Image, StyleSheet, Text, View } from 'react-native';

import { SoloEnfocada } from '@/components/SoloEnfocada';
import { FondoPantalla } from '@/components/FondoPantalla';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blanco.png');
const sello = require('@/assets/images/sello-small.png');

// TODO: leer el usuario y su progreso del backend (login + /progreso).
const USUARIO = { nombre: 'Kristell', nivel: 'Aprendiz de acuarela' };
const DATOS = [
  { etiqueta: 'Curso actual', valor: 'Acuarela' },
  { etiqueta: 'Lecciones completadas', valor: '0 de 5' },
  { etiqueta: 'Ideas guardadas', valor: '0' },
];

export default function Perfil() {
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={blanco} modo="rotado" />
      <View style={styles.centro}>
        <Image source={sello} style={styles.sello} resizeMode="contain" tintColor={colors.cafeOscuro} />
        <Text style={styles.nombre}>{USUARIO.nombre}</Text>
        <Text style={styles.nivel}>{USUARIO.nivel}</Text>
        <View style={styles.datos}>
          {DATOS.map((d) => (
            <View key={d.etiqueta} style={styles.fila}>
              <Text style={styles.etiqueta}>{d.etiqueta}</Text>
              <Text style={styles.valor}>{d.valor}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  centro: { position: 'absolute', left: 0, right: 0, top: '20%', alignItems: 'center' },
  sello: { width: 96, height: 94 },
  nombre: { fontFamily: fuentes.titulo, fontSize: 30, lineHeight: 34, color: colors.cafe, marginTop: 10 },
  nivel: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 24, color: colors.textoSuave },
  datos: { width: '78%', marginTop: 28, gap: 6 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#D9D6BC', paddingBottom: 4 },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 26, color: colors.textoSuave },
  valor: { fontFamily: fuentes.titulo, fontSize: 18, lineHeight: 26, color: colors.texto },
});
