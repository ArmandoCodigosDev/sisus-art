import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { ConfirmarSalir } from '@/components/ConfirmarSalir';
import { FondoPantalla } from '@/components/FondoPantalla';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { elegirCurso, useSesion } from '@/services/sesion';
import { fuentes } from '@/styles/colors';

const azul = require('@/assets/images/fondo-azul.png');
const tablero = require('@/assets/images/Tablero.png');
const nota = require('@/assets/images/papel.png');
const patita = require('@/assets/images/patita.png');

const nativo = Platform.OS !== 'web';

// Notas del tablero: posición en % del tablero, giro, color de la tachuela y
// tiempo del vaivén. TODO: cargar los cursos desde el backend (obtenerCursos).
const NOTAS = [
  { id: 1, titulo: 'Acuarela', x: 8, y: 14, giro: -4, tachuela: '#2F5BD9', ms: 2600 },
  { id: 2, titulo: 'Óleo', x: 40, y: 10, giro: 3, tachuela: '#B3261E', ms: 3000 },
  { id: 3, titulo: 'Dibujo', x: 66, y: 24, giro: 5, tachuela: '#6F42C1', ms: 2800 },
  { id: 4, titulo: 'Acrílico', x: 42, y: 48, giro: -3, tachuela: '#2F9E44', ms: 3400 },
];

// Valor que va y viene sin parar (0 → 1 → 0 ...), con suavizado.
// La pantalla se queda montada (solo se oculta) al cambiar de sección,
// así el balanceo nunca se detiene.
function useVaiven(ms: number, retraso = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: ms, delay: retraso, easing: Easing.inOut(Easing.sin), useNativeDriver: nativo }),
        Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: nativo }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [v, ms, retraso]);
  return v;
}

type NotaData = (typeof NOTAS)[number];

function Nota({ n, elegida, onPress }: { n: NotaData; elegida: boolean; onPress: () => void }) {
  const v = useVaiven(n.ms, n.id * 150);
  const rotar = v.interpolate({ inputRange: [0, 1], outputRange: [`${n.giro - 2.5}deg`, `${n.giro + 2.5}deg`] });
  return (
    <Animated.View
      style={[
        styles.nota,
        { left: `${n.x}%`, top: `${n.y + 14}%`, transform: [{ rotate: rotar }, { scale: elegida ? 1.1 : 1 }], zIndex: elegida ? 2 : 1 },
      ]}
    >
      {elegida && <View style={styles.resplandor} />}
      <Pressable onPress={onPress} style={styles.notaToque} accessibilityRole="button" accessibilityState={{ selected: elegida }} accessibilityLabel={n.titulo}>
        <Image source={nota} style={styles.rellenar} resizeMode="stretch" />
        {elegida && <View style={styles.tinte} />}
        <View style={[styles.tachuela, { backgroundColor: n.tachuela }, elegida && styles.tachuelaElegida]} />
        <Text style={[styles.titulo, elegida && styles.tituloElegido]}>{n.titulo}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function Cursos() {
  const { curso: elegido } = useSesion(); // el curso elegido al iniciar sesión
  const [nuevo, setNuevo] = useState(NOTAS[0]); // curso que se quiere elegir
  const [pregunta, setPregunta] = useState(false);
  const actual = NOTAS.find((n) => n.id === elegido);
  const tocar = (n: NotaData) => {
    if (n.id === elegido) return;
    setNuevo(n);
    setPregunta(true);
  };
  const balanceo = useVaiven(3200); // el tablero cuelga de la cuerda y se mece
  const saludo = useVaiven(900); // la patita saluda como parabrisas

  const mecer = balanceo.interpolate({ inputRange: [0, 1], outputRange: ['-1.4deg', '1.4deg'] });
  const saludar = saludo.interpolate({ inputRange: [0, 1], outputRange: ['-9deg', '13deg'] });

  return (
    <SoloEnfocada mantener>
      <View style={styles.raiz}>
        <FondoPantalla fuente={azul} />

        <Animated.View style={[styles.tablero, { transform: [{ rotate: mecer }] }]}>
          <Image source={tablero} style={styles.rellenar} resizeMode="contain" />
          {NOTAS.map((n) => (
            <Nota key={n.id} n={n} elegida={n.id === elegido} onPress={() => tocar(n)} />
          ))}
        </Animated.View>

        {/* la patita va aparte y al final: queda encima del tablero y de todos los papeles */}
        <View style={styles.capaPatita} pointerEvents="none">
          {/* Mamá saluda desde la izquierda; el extremo de la pata queda fuera de la pantalla */}
            <Animated.Image
              source={patita}
              resizeMode="contain"
              pointerEvents="none"
              style={[styles.patita, { transform: [{ rotate: saludar }] }]}
            />
        </View>

        <ConfirmarSalir
          visible={pregunta}
          titulo={`¿Cambiar a ${nuevo.titulo}?`}
          texto={actual ? `Dejarás ${actual.titulo} por ${nuevo.titulo}.` : `Empezarás ${nuevo.titulo}.`}
          si="Sí, cambiar"
          onCancelar={() => setPregunta(false)}
          onConfirmar={() => {
            elegirCurso(nuevo.id);
            setPregunta(false);
          }}
        />
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  rellenar: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  // la cuerda cuelga de arriba: el balanceo gira desde el centro superior
  tablero: { position: 'absolute', left: '8%', width: '84%', top: '13.5%', aspectRatio: 376 / 473, transformOrigin: '50% 0%' },
  // gira desde la base de la pata (abajo a la izquierda, fuera de pantalla)
  capaPatita: { position: 'absolute', left: '8%', width: '84%', top: '13.5%', aspectRatio: 376 / 473, zIndex: 20, elevation: 20 },
  patita: { position: 'absolute', left: '-48%', top: '38%', width: '82%', height: undefined, aspectRatio: 1, transformOrigin: '8% 88%' },
  nota: { position: 'absolute', width: '26%', aspectRatio: 97 / 112, transformOrigin: '50% 0%' },
  notaToque: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  resplandor: { position: 'absolute', top: -7, left: -7, right: -7, bottom: -7, borderRadius: 12, backgroundColor: 'rgba(255, 214, 102, 0.75)' },
  tinte: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 6, backgroundColor: 'rgba(255, 200, 80, 0.35)' },
  tachuela: { position: 'absolute', top: 6, width: 10, height: 10, borderRadius: 5 },
  tachuelaElegida: { width: 13, height: 13, borderRadius: 7, top: 5 },
  titulo: { fontFamily: fuentes.pixel, fontSize: 22, lineHeight: 22, color: '#7A6A55', marginTop: 8 },
  tituloElegido: { color: '#4A3320' },
});
