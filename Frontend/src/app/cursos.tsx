import { Image, StyleSheet, Text, View } from 'react-native';

import { SoloEnfocada } from '@/components/SoloEnfocada';
import { FondoPantalla } from '@/components/FondoPantalla';
import { fuentes } from '@/styles/colors';

const azul = require('@/assets/images/fondo-azul.png');
const tablero = require('@/assets/images/Tablero.png');
const nota = require('@/assets/images/papel.png');
const patita = require('@/assets/images/patita.png');

// Notas del tablero: posición en % del tablero, giro y color de la tachuela.
// TODO: cargar los cursos desde el backend (obtenerCursos) y mostrar uno por nota.
const NOTAS = [
  { id: 1, titulo: 'Acuarela', x: 8, y: 14, giro: -4, tachuela: '#2F5BD9' },
  { id: 2, titulo: 'Óleo', x: 40, y: 10, giro: 3, tachuela: '#B3261E' },
  { id: 3, titulo: '', x: 66, y: 24, giro: 5, tachuela: '#6F42C1' },
  { id: 4, titulo: '', x: 42, y: 48, giro: -3, tachuela: '#2F9E44' },
];

export default function Cursos() {
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={azul} />

      <View style={styles.tablero}>
        <Image source={tablero} style={styles.rellenar} resizeMode="contain" />
        {NOTAS.map((n) => (
          <View
            key={n.id}
            style={{
              position: 'absolute',
              left: `${n.x}%`,
              top: `${n.y + 14}%`,
              width: '26%',
              aspectRatio: 97 / 112,
              transform: [{ rotate: `${n.giro}deg` }],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Image source={nota} style={styles.rellenar} resizeMode="stretch" />
            <View style={[styles.tachuela, { backgroundColor: n.tachuela }]} />
            {n.titulo !== '' && <Text style={styles.titulo}>{n.titulo}</Text>}
          </View>
        ))}
        {/* Mamá asomándose por la izquierda, tocando el tablero */}
        <Image
          source={patita}
          style={styles.patita}
          resizeMode="contain"
          pointerEvents="none"
        />
      </View>
    </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  rellenar: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  tablero: { position: 'absolute', left: '8%', width: '84%', top: '13.5%', aspectRatio: 376 / 473 },
  patita: { position: 'absolute', left: '-12%', top: '40%', width: '48%', height: undefined, aspectRatio: 1 },
  tachuela: { position: 'absolute', top: 6, width: 10, height: 10, borderRadius: 5 },
  titulo: { fontFamily: fuentes.pixel, fontSize: 22, lineHeight: 22, color: '#7A6A55', marginTop: 8 },
});
