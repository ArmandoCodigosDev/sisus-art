import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BotonMancha } from '@/components/BotonMancha';
import { CursoOpcion } from '@/components/CursoOpcion';
import { CampoCozy } from '@/components/CampoCozy';
import { altoVerdeCompleto, FondoAuth } from '@/components/FondoAuth';
import { AbrirPapel } from '@/components/AbrirPapel';
import { Mariposa } from '@/components/Mariposa';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { Texto as Text } from '@/components/Texto';
import { guardar, leer } from '@/services/almacen';
import { empezarCon, entrar, registrar } from '@/services/authService';
import { mensajeDeError } from '@/services/errores';
import { setPapelTapando } from '@/services/estadoPapel';
import { correoValido } from '@/services/perfil';
import { cargarCursoGuardado, CURSOS, elegirCurso, iniciarSesion, useSesion } from '@/services/sesion';
import { colors, fuentes } from '@/styles/colors';

const nota = require('@/assets/images/papel.png');
const sello = require('@/assets/images/sello-log.png');
const logo = require('@/assets/images/logo-sisus-g.png');
const flecha = require('@/assets/images/flecha.png');

type Paso = 'inicio' | 'registro' | 'entrar' | 'curso';

const REGLAS = [
  { texto: '8 caracteres', ok: (s: string) => s.length >= 8 },
  { texto: '1 mayúscula', ok: (s: string) => /[A-ZÁÉÍÓÚÑ]/.test(s) },
  { texto: '1 número', ok: (s: string) => /\d/.test(s) },
];

// Cada paso entra con un fundido suave.
function Entrada({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [v]);
  return (
    <Animated.View style={{ width: '100%', alignItems: 'center', opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

// Inicio (como el UX de referencia): 1) Bienvenida con Mamá y "Comenzar"
// 2) Crear cuenta · 3) Iniciar sesión · 4) Elegir el curso con el que se empieza → carga → Aprende.
// Crear cuenta → POST /api/auth/register · Iniciar sesión → POST /api/auth/login (guardan el token).
export default function Bienvenida() {
  const router = useRouter();
  const { curso, activa } = useSesion();
  const [saliendo, setSaliendo] = useState(false); // datos completos: la mariposa se va
  const [ronda, setRonda] = useState(0); // al cerrar sesión se reinicia la pantalla
  const [paso, setPaso] = useState<Paso>('inicio');
  const [cuenta, setCuenta] = useState<'registro' | 'entrar'>('entrar'); // por dónde llegó, para la flecha de volver
  const [correo, setCorreo] = useState('');
  const [nombre, setNombre] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<{ correo?: string; nombre?: string; clave?: string }>({});
  const [errorApi, setErrorApi] = useState(''); // lo que responde la API (correo repetido, contraseña mal, sin conexión…)
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    leer('sisus_correo').then((c) => c && setCorreo(c));
    cargarCursoGuardado();
  }, []);

  // al cerrar sesión se vuelve a la bienvenida
  useEffect(() => {
    if (activa) return;
    setPaso('inicio');
    setClave('');
    setErrores({});
    setSaliendo(false);
    setRonda((r) => r + 1);
  }, [activa]);

  const ir = (p: Paso) => {
    setErrores({});
    setErrorApi('');
    setPaso(p);
  };

  const validar = async (conNombre: boolean) => {
    if (enviando) return;
    const e: typeof errores = {};
    if (!correoValido(correo.trim())) e.correo = 'Escribe un correo válido';
    if (conNombre && nombre.trim().length < 2) e.nombre = 'Escribe tu nombre';
    if (conNombre ? !REGLAS.every((r) => r.ok(clave)) : !clave) e.clave = conNombre ? 'La contraseña no cumple las reglas' : 'Escribe tu contraseña';
    setErrores(e);
    setErrorApi('');
    if (Object.keys(e).length) return;

    setEnviando(true);
    try {
      if (conNombre) await registrar(nombre.trim(), correo.trim(), clave);
      else await entrar(correo.trim(), clave);
    } catch (err) {
      setErrorApi(mensajeDeError(err));
      return;
    } finally {
      setEnviando(false);
    }
    guardar('sisus_correo', recordar ? correo.trim() : '');
    setClave(''); // la contraseña no se queda en memoria
    setCuenta(conNombre ? 'registro' : 'entrar');
    if (conNombre) {
      ir('curso'); // cuenta nueva: pregunta con qué curso empieza
    } else {
      // cuenta existente: entra directo con el curso que tenía
      setSaliendo(true);
      setTimeout(empezar, 900);
    }
  };

  const empezar = async () => {
    await empezarCon(curso);
    setPapelTapando(true);
    router.replace({ pathname: '/cargando', params: { destino: 'inicio' } } as never);
  };

  const { width: ancho } = useWindowDimensions();
  const inicio = paso === 'inicio';
  const { height: alturaPantalla } = useWindowDimensions();
  // 0 = bienvenida (sello grande) · 1 = formularios (sello chico arriba): se encoge y sube con rebote
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(p, { toValue: inicio ? 0 : 1, friction: 4.5, tension: 55, useNativeDriver: true }).start();
  }, [inicio, p]);
  const alto = inicio ? altoVerdeCompleto(ancho) : 235;
  const atras: Paso | null = paso === 'registro' || paso === 'entrar' ? 'inicio' : paso === 'curso' ? cuenta : null;
  const puntos = ['registro', 'entrar'].includes(paso) ? 1 : paso === 'curso' ? 2 : 0;

  return (
    <SoloEnfocada>
      <View style={styles.raiz}>
        <FondoAuth alto={alto}>
          {/* sello de Mamá y logo sobre el techo verde */}
          <Animated.View
            style={[styles.marca, { top: 96, transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [0, -124] }) }, { scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) }] }]}
            pointerEvents="none">
            <View>
              <Image source={sello} style={{ width: 190, height: 187 }} resizeMode="contain" />
              <Image source={logo} style={{ width: 150, height: 98, marginTop: 14, alignSelf: 'center' }} resizeMode="contain" />
              {/* la mariposa se posa a la derecha del logo y se va al completar los datos */}
              <Mariposa key={ronda} sale={paso === 'curso' || saliendo} style={{ left: 162, top: 218 }} />
            </View>
          </Animated.View>
        </FondoAuth>
        <KeyboardAvoidingView style={styles.zona} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {atras && (
            <Pressable onPress={() => ir(atras)} hitSlop={14} style={styles.atras} accessibilityRole="button" accessibilityLabel="Volver">
              <Image source={flecha} style={styles.flecha} resizeMode="contain" tintColor="#FFFFFF" />
            </Pressable>
          )}
          <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.contenido, { paddingTop: inicio ? alto + 18 : alto + 28 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            {paso === 'registro' && (
              <Entrada key="registro">
                <Text style={styles.titulo}>Crea tu cuenta</Text>
                <CampoCozy etiqueta="Correo" value={correo} onChangeText={setCorreo} error={errores.correo} autoCapitalize="none" keyboardType="email-address" placeholder="tucorreo@correo.com" />
                <CampoCozy etiqueta="Nombre" value={nombre} onChangeText={setNombre} error={errores.nombre} placeholder="¿Cómo te llamas?" />
                <CampoCozy etiqueta="Contraseña" secreto value={clave} onChangeText={setClave} error={errores.clave} autoCapitalize="none" placeholder="Crea una contraseña" />
                <View style={styles.reglas}>
                  {REGLAS.map((r) => (
                    <View key={r.texto} style={styles.regla}>
                      <View style={[styles.barra, r.ok(clave) && styles.barraOk]} />
                      <Text style={styles.reglaTexto}>{r.texto}</Text>
                    </View>
                  ))}
                </View>
                <BotonMancha texto={enviando ? 'Un momento…' : 'Siguiente'} onPress={() => validar(true)} style={styles.boton} tamanoTexto={enviando ? 30 : 40} />
                {errorApi !== '' && <Text style={styles.errorApi}>{errorApi}</Text>}
                <Pressable onPress={() => ir('entrar')} hitSlop={10}>
                  <Text style={styles.pie}>¿Ya tienes cuenta? <Text style={styles.enlaceInline}>Inicia sesión</Text></Text>
                </Pressable>
              </Entrada>
            )}

            {paso === 'entrar' && (
              <Entrada key="entrar">
                <Text style={styles.titulo}>Inicia sesión</Text>
                <CampoCozy etiqueta="Correo" value={correo} onChangeText={setCorreo} error={errores.correo} autoCapitalize="none" keyboardType="email-address" placeholder="tucorreo@correo.com" />
                <CampoCozy etiqueta="Contraseña" secreto value={clave} onChangeText={setClave} error={errores.clave} autoCapitalize="none" placeholder="Tu contraseña" />
                <View style={styles.fila}>
                  <Pressable onPress={() => setRecordar(!recordar)} style={styles.recordar} hitSlop={8} accessibilityRole="checkbox" accessibilityState={{ checked: recordar }}>
                    <View style={[styles.caja, recordar && styles.cajaOn]}>{recordar && <Text style={styles.palomita}>✓</Text>}</View>
                    <Text style={styles.reglaTexto}>Recordarme</Text>
                  </Pressable>
                  <Text style={styles.reglaTexto}>¿Olvidaste tu contraseña?</Text>
                </View>
                <BotonMancha texto={enviando ? 'Un momento…' : 'Entrar'} onPress={() => validar(false)} style={styles.boton} tamanoTexto={enviando ? 30 : 40} />
                {errorApi !== '' && <Text style={styles.errorApi}>{errorApi}</Text>}
                <Pressable onPress={() => ir('registro')} hitSlop={10}>
                  <Text style={styles.pie}>¿Eres nuevo? <Text style={styles.enlaceInline}>Regístrate</Text></Text>
                </Pressable>
              </Entrada>
            )}

            {paso === 'curso' && (
              <Entrada key="curso">
                <Text style={styles.titulo}>¿Con qué curso empiezas?</Text>
                <Text style={styles.texto}>Será el primero que veas en Aprende. Puedes cambiarlo cuando quieras.</Text>
                <View style={styles.lista}>
                  {CURSOS.map((c) => (
                    <CursoOpcion key={c.id} titulo={c.titulo} elegido={c.id === curso} onPress={() => elegirCurso(c.id)} />
                  ))}
                </View>
                <BotonMancha texto="Empezar" onPress={empezar} style={styles.boton} tamanoTexto={40} />
              </Entrada>
            )}
          </ScrollView>
          {inicio && (
            <View style={[styles.centroInicio, { top: alto, height: alturaPantalla - alto - 270 }]}>
              <Entrada key="inicio">
                <Text style={styles.titulo}>Aprende arte con calma</Text>
                <Text style={styles.texto}>Acuarela, óleo, dibujo y acrílico, a tu propio ritmo. Mamá te acompaña.</Text>
              </Entrada>
            </View>
          )}
          {inicio && (
            <View style={styles.pieInicio}>
              <BotonMancha texto="Comenzar" onPress={() => ir('registro')} style={styles.boton} tamanoTexto={40} />
              <Pressable onPress={() => ir('entrar')} hitSlop={10}>
                <Text style={styles.enlace}>Ya tengo cuenta</Text>
              </Pressable>
            </View>
          )}
          {/* puntitos de avance */}
          <View style={styles.puntos}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.punto, i === puntos && styles.puntoOn]} />
            ))}
          </View>
        </KeyboardAvoidingView>
        <AbrirPapel />
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  zona: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  gato: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  contenido: { alignItems: 'center', paddingBottom: 30 },
  atras: { position: 'absolute', left: 22, top: 52, zIndex: 5 },
  flecha: { width: 30, height: 29 },
  titulo: { fontFamily: fuentes.titulo, fontSize: 28, lineHeight: 34, color: colors.cafeOscuro, textAlign: 'center', marginTop: 4, marginBottom: 2 },
  marca: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  centroInicio: { position: 'absolute', left: 0, right: 0, justifyContent: 'center', alignItems: 'center' },
  pieInicio: { position: 'absolute', left: 0, right: 0, bottom: 150, alignItems: 'center' },
  texto: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 26, color: colors.textoSuave, textAlign: 'center', alignSelf: 'center', width: '76%', marginTop: 2 },
  boton: { marginTop: 10, width: 190, height: 74 },
  enlace: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 26, color: colors.cafe, textDecorationLine: 'underline', marginTop: 6 },
  errorApi: { fontFamily: fuentes.cuerpo, fontSize: 22, lineHeight: 24, color: '#B8615A', textAlign: 'center', width: '80%', marginTop: 4 },
  pie: { fontFamily: fuentes.cuerpo, fontSize: 22, lineHeight: 24, color: colors.textoSuave, marginTop: 6 },
  enlaceInline: { fontFamily: fuentes.cuerpo, fontSize: 22, color: colors.cafe, textDecorationLine: 'underline' },
  reglas: { flexDirection: 'row', justifyContent: 'space-between', width: '82%', marginTop: 8 },
  regla: { width: '31%' },
  barra: { height: 5, borderRadius: 3, backgroundColor: '#D9D6BC' },
  barraOk: { backgroundColor: '#4FA36B' },
  reglaTexto: { fontFamily: fuentes.cuerpo, fontSize: 18, lineHeight: 20, color: colors.textoSuave },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '82%', marginTop: 10 },
  recordar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caja: { width: 16, height: 16, borderRadius: 4, borderWidth: 1.5, borderColor: colors.cafe, alignItems: 'center', justifyContent: 'center' },
  cajaOn: { backgroundColor: colors.cafe },
  palomita: { color: '#fff', fontSize: 11, lineHeight: 13 },
  lista: { marginTop: 10, alignSelf: 'center', alignItems: 'flex-start', gap: 2 },
  cursos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', width: '84%', gap: 12, marginTop: 14 },
  nota: { width: '44%', height: 62, alignItems: 'center', justifyContent: 'center' },
  fondoNota: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  resplandor: { position: 'absolute', top: -5, left: -5, right: -5, bottom: -5, borderRadius: 10, backgroundColor: 'rgba(255, 214, 102, 0.75)' },
  tinte: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 4, backgroundColor: 'rgba(255, 200, 80, 0.35)' },
  textoNota: { fontFamily: fuentes.pixel, fontSize: 24, lineHeight: 26, color: '#7A6A55' },
  textoElegido: { color: '#4A3320' },
  puntos: { position: 'absolute', left: 0, right: 0, bottom: 36, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  punto: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#D9D6BC' },
  puntoOn: { backgroundColor: colors.cafe },
});
