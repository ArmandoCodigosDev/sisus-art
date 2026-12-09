import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { BotonMancha } from '@/components/BotonMancha';
import { Mariposa } from '@/components/Mariposa';
import { FondoPantalla, RecorteForma } from '@/components/FondoPantalla';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { pedirPalabra } from '@/services/arbolService';
import { ESPERA_MS, formatear, iniciarEspera, obtenerProximo } from '@/services/esperaArbol';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blancoC.png');
const pasto = require('@/assets/images/pasto.png');
const arbol = require('@/assets/images/arbol.png');
const hojaVerde = require('@/assets/images/hoja-arbol.png');
const hojaNaranja = require('@/assets/images/hoja-arbol-naranja.png');

// Hojitas del árbol (posición en % del árbol, giro). Se quedan en el árbol;
// al sacudir cae una, crece y revela la idea para dibujar.
// La palabra viene del backend (GET /api/arbol); PALABRAS es el respaldo si no hay conexión.
const HOJAS = [
  { x: 28, y: 20, giro: -30 },
  { x: 46, y: 10, giro: 15 },
  { x: 63, y: 19, giro: 40 },
  { x: 36, y: 34, giro: -10 },
  { x: 55, y: 32, giro: 25 },
  { x: 72, y: 36, giro: -35 },
  { x: 22, y: 38, giro: 20 },
  { x: 49, y: 46, giro: -20 },
];
// Frases de RESPALDO (sin conexión). Las reales vienen de GET /api/arbol; si cambias
// alguna aquí, cámbiala también en el backend (FrasesArbol en DatabaseInitializer.cs).
const PALABRAS = [
  'Un pez volando entre nubes',
  'Tu taza favorita al amanecer',
  'Un zorro con bufanda',
  'Lluvia sobre una ventana',
  'Un hongo con casita',
  'Un gato en la luna',
  'Una tetera con alas',
  'Flores dentro de un frasco',
  'Una ballena en el cielo',
  'Un faro bajo la tormenta',
  'Un pulpo con paraguas',
  'Tu sueño de anoche',
  'Un jardín en miniatura',
  'El bosque de noche',
  'Mariposas de acuarela',
  'Un atardecer rosa',
];

const GRANDE = 150; // tamaño de la hoja que revela la palabra
const nativo = Platform.OS !== 'web';
const RELACION = 1.08; // alto / ancho de la hoja

function Hoja({ tam, naranja }: { tam: number; naranja?: boolean }) {
  return <Image source={naranja ? hojaNaranja : hojaVerde} style={{ width: tam, height: tam * RELACION }} resizeMode="contain" />;
}

function otroDistinto(max: number, anterior: number) {
  let n = Math.floor(Math.random() * max);
  if (n === anterior) n = (n + 1) % max;
  return n;
}

export default function Ideas() {
  const { width: ancho } = useWindowDimensions();
  const [lado, setLado] = useState(336);
  const [ocupado, setOcupado] = useState(false);
  const [activa, setActiva] = useState<{ i: number; palabra: string } | null>(null);
  const ultima = useRef({ hoja: -1, palabra: -1 });

  // Mariposas posadas en el árbol: se van al sacudir y regresan pasado un rato
  const [ronda, setRonda] = useState(0);
  const [huyen, setHuyen] = useState(false);
  const volver = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (volver.current) clearTimeout(volver.current); }, []);

  // Espera de 5 min entre sacudidas (se guarda, así sigue aunque cambies de sección o cierres la app)
  const [proximo, setProximo] = useState(0);
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => {
    obtenerProximo().then((t) => {
      setProximo(t);
      setAhora(Date.now());
    });
  }, []);
  useEffect(() => {
    if (!proximo) return;
    const id = setInterval(() => {
      const t = Date.now();
      setAhora(t);
      if (t >= proximo) {
        setProximo(0);
        clearInterval(id);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [proximo]);
  const restante = proximo ? Math.max(0, proximo - ahora) : 0;
  const esperando = restante > 0;

  const sacudida = useRef(new Animated.Value(0)).current; // temblor del árbol
  const caida = useRef(new Animated.Value(0)).current; // 0→1 cae, 1→2 crece y va al centro
  const palabra = useRef(new Animated.Value(0)).current; // aparece la palabra
  const visible = useRef(new Animated.Value(1)).current; // desvanecer al cerrar

  const sacudir = () => {
    if (ocupado || esperando) return;
    setOcupado(true);
    setActiva(null);
    setHuyen(true);
    if (volver.current) clearTimeout(volver.current);
    volver.current = setTimeout(() => { setHuyen(false); setRonda((r) => r + 1); }, 14000);
    setProximo(Date.now() + ESPERA_MS);
    setAhora(Date.now());
    iniciarEspera().then(setProximo);
    caida.setValue(0);
    palabra.setValue(0);
    visible.setValue(1);

    const i = otroDistinto(HOJAS.length, ultima.current.hoja);
    const w = otroDistinto(PALABRAS.length, ultima.current.palabra);
    ultima.current = { hoja: i, palabra: w };

    // se pide la palabra mientras el árbol tiembla; si tarda más de 1.5 s, se usa una de respaldo
    const respaldo = new Promise<null>((r) => setTimeout(() => r(null), 1500));
    const desdeApi = Promise.race([pedirPalabra(), respaldo]);

    const temblor = (v: number) => Animated.timing(sacudida, { toValue: v, duration: 70, useNativeDriver: nativo });
    Animated.sequence([temblor(1), temblor(-1), temblor(1), temblor(-1), temblor(1), temblor(-1), temblor(1), temblor(-1), temblor(0.5), temblor(0)]).start(async () => {
      const texto = await desdeApi; // la frase viene del backend; sin conexión, una de PALABRAS
      setActiva({ i, palabra: texto ?? PALABRAS[w] });
      Animated.sequence([
        Animated.timing(caida, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: nativo }),
        Animated.timing(caida, { toValue: 2, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }),
        Animated.timing(palabra, { toValue: 1, duration: 600, useNativeDriver: nativo }),
      ]).start(() => setOcupado(false));
    });
  };

  const cerrar = () => {
    if (ocupado) return;
    Animated.timing(visible, { toValue: 0, duration: 250, useNativeDriver: nativo }).start(() => setActiva(null));
  };

  const giro = sacudida.interpolate({ inputRange: [-1, 1], outputRange: ['-2.5deg', '2.5deg'] });

  // trayecto de la hoja que cae (coordenadas dentro del cuadro del árbol)
  const h = activa ? HOJAS[activa.i] : HOJAS[0];
  const sx = (h.x / 100) * lado + 15;
  const sy = (h.y / 100) * lado + 15;
  const suelo = lado * 0.8;
  const centro = { x: lado * 0.5, y: lado * 0.42 };

  return (
    <SoloEnfocada>
      <View style={styles.raiz}>
        <FondoPantalla fuente={blanco} />

        {/* el pasto se recorta con la franja blanca: queda al ras de la madera sin tocarla */}
        <RecorteForma>
          {(p) => <Image source={pasto} style={[styles.pasto, { width: ancho + 60 }, p(-30, 360)]} resizeMode="stretch" />}
        </RecorteForma>

        <Text style={styles.titulo}>Árbol de las Ideas</Text>

        <Animated.View style={[styles.arbol, { transform: [{ rotate: giro }] }]} onLayout={(e) => setLado(e.nativeEvent.layout.width)}>
          <Image source={arbol} style={styles.arbolImg} resizeMode="contain" />

          {HOJAS.map((hoja, i) =>
            activa?.i === i ? null : (
              <Animated.View
                key={i}
                style={[
                  styles.hoja,
                  {
                    left: `${hoja.x}%`,
                    top: `${hoja.y}%`,
                    transform: [
                      { translateY: sacudida.interpolate({ inputRange: [-1, 1], outputRange: [-5 - (i % 3) * 2, 5 + (i % 3) * 2] }) },
                      { rotate: sacudida.interpolate({ inputRange: [-1, 1], outputRange: [`${hoja.giro - 22 * (i % 2 ? 1 : -1)}deg`, `${hoja.giro + 22 * (i % 2 ? 1 : -1)}deg`] }) },
                    ],
                  },
                ]}
              >
                <Hoja tam={30} />
              </Animated.View>
            ),
          )}


          {/* mariposas encima del árbol y de las hojas; la segunda va volteada al otro lado */}
          <Mariposa key={`a${ronda}`} sale={huyen} ritmo={1.8} style={{ left: '14%', top: '26%' }} />
          <View style={{ position: 'absolute', left: '74%', top: '27%', transform: [{ scaleX: -1 }] }} pointerEvents="none">
            <Mariposa key={`b${ronda}`} sale={huyen} ritmo={2.2} retraso={2500} />
          </View>

          {/* la hoja que cae: baja con vaivén, crece y muestra la palabra */}
          {activa && (
            <Animated.View
              style={[
                styles.caida,
                {
                  left: sx - GRANDE / 2,
                  top: sy - (GRANDE * RELACION) / 2,
                  opacity: visible,
                  transform: [
                    { translateX: caida.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1, 2], outputRange: [0, 14, -12, 10, -6, 0, centro.x - sx] }) },
                    { translateY: caida.interpolate({ inputRange: [0, 1, 2], outputRange: [0, suelo - sy, centro.y - sy] }) },
                    { rotate: caida.interpolate({ inputRange: [0, 1, 2], outputRange: ['0deg', '400deg', '360deg'] }) },
                    { scale: caida.interpolate({ inputRange: [0, 1, 2], outputRange: [0.2, 0.2, 1] }) },
                  ],
                },
              ]}
            >
              <Pressable onPress={cerrar} style={styles.caidaToque}>
                <Hoja tam={GRANDE} />
                <Animated.View style={[StyleSheet.absoluteFill, { opacity: caida.interpolate({ inputRange: [1, 2], outputRange: [0, 1], extrapolate: 'clamp' }) }]}>
                  <Hoja tam={GRANDE} naranja />
                </Animated.View>
              </Pressable>
              <Animated.Text
                pointerEvents="none"
                style={[styles.palabra, { opacity: palabra, transform: [{ scale: palabra.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}
              >
                {activa.palabra}
              </Animated.Text>
            </Animated.View>
          )}
        </Animated.View>

        <BotonMancha
          texto={esperando ? formatear(restante) : 'Sacudir'}
          style={[styles.boton, esperando && styles.botonEspera]}
          onPress={sacudir}
        />
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  pasto: { position: 'absolute', height: 420 },
  titulo: { position: 'absolute', top: '19%', width: '100%', textAlign: 'center', fontFamily: fuentes.pixel, fontSize: 60, lineHeight: 62, color: '#B1AF9B' },
  arbol: { position: 'absolute', left: '10%', width: '80%', top: '24%', aspectRatio: 1 },
  arbolImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  hoja: { position: 'absolute' },
  caida: { position: 'absolute', width: GRANDE, height: GRANDE * RELACION, alignItems: 'center', justifyContent: 'center' },
  caidaToque: { width: GRANDE, height: GRANDE * RELACION },
  palabra: { position: 'absolute', width: GRANDE * 0.6, fontFamily: fuentes.titulo, fontSize: 19, lineHeight: 21, color: colors.cafeOscuro, textAlign: 'center' },
  boton: { position: 'absolute', right: 14, top: '55%', marginTop: 20, width: 190, height: 74 },
  botonEspera: { opacity: 0.55 },
});
