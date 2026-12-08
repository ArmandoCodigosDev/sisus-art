import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { BotonMancha } from '@/components/BotonMancha';
import { ConfirmarSalir } from '@/components/ConfirmarSalir';
import { FondoPantalla } from '@/components/FondoPantalla';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { avisosActivados, guardarAvisos } from '@/services/esperaArbol';
import { mensajeDeError } from '@/services/errores';
import { setPapelTapando } from '@/services/estadoPapel';
import { cargarPerfil, COLORES_SELLO, PERFIL_INICIAL } from '@/services/perfil';
import { borrarToken } from '@/services/tokenStorage';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blancoC.png');
const sello = require('@/assets/images/sello-small.png');

const OPCIONES = [
  { id: 'perfil', texto: 'Editar perfil', ruta: '/perfil-editar' },
  { id: 'clave', texto: 'Cambiar contraseña', ruta: '/perfil-clave' },
  { id: 'idioma', texto: 'Idioma', valor: 'Español' },
  { id: 'ayuda', texto: 'Ayuda', ruta: '/perfil-ayuda' },
  { id: 'acerca', texto: 'Acerca de Sisus Art', ruta: '/perfil-acerca' },
];

export default function Perfil() {
  const router = useRouter();
  const [usuario, setUsuario] = useState(PERFIL_INICIAL);
  const [avisos, setAvisos] = useState(true);
  const [mensaje, setMensaje] = useState('');

  // el perfil viene de la API; se vuelve a pedir cada vez que se regresa a Yo (por si se editó)
  useFocusEffect(
    useCallback(() => {
      cargarPerfil()
        .then(setUsuario)
        .catch((e) => setMensaje(mensajeDeError(e, 'No se pudo cargar tu perfil')));
    }, []),
  );
  useEffect(() => {
    avisosActivados().then(setAvisos);
  }, []);

  const cambiarAvisos = (v: boolean) => {
    setAvisos(v);
    guardarAvisos(v);
  };

  const tocar = (o: { id: string; ruta?: string }) => {
    if (o.ruta) router.push(o.ruta as never);
    else setMensaje('Por ahora Sisus Art solo está en español');
  };

  const [confirmando, setConfirmando] = useState(false);
  // confirmado: pantalla de carga y de vuelta a "Aprende arte con calma"
  const cerrarSesion = async () => {
    setConfirmando(false);
    await borrarToken();
    setPapelTapando(true);
    router.replace({ pathname: '/cargando', params: { destino: 'salir' } } as never);
  };

  return (
    <SoloEnfocada>
      <View style={styles.raiz}>
        <FondoPantalla fuente={blanco} />
        <ScrollView style={styles.zona} contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
          <Image source={sello} style={styles.sello} resizeMode="contain" tintColor={COLORES_SELLO[usuario.sello]} />
          <Text style={styles.nombre}>{usuario.nombre}</Text>
          <Text style={styles.correo}>{usuario.apodo ? `@${usuario.apodo} · ` : ''}{usuario.correo}</Text>

          <View style={styles.lista}>
            {OPCIONES.map((o) => (
              <Pressable key={o.id} style={styles.fila} onPress={() => tocar(o)}>
                <Text style={styles.etiqueta}>{o.texto}</Text>
                <Text style={styles.valor}>{o.valor ?? '›'}</Text>
              </Pressable>
            ))}
            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Notificaciones</Text>
              <Switch
                value={avisos}
                onValueChange={cambiarAvisos}
                trackColor={{ false: colors.tan, true: colors.cafe }}
                thumbColor={colors.crema}
              />
            </View>
          </View>

          <BotonMancha texto="Cerrar sesión" tamanoTexto={28} style={styles.salir} onPress={() => setConfirmando(true)} />
          {mensaje !== '' && <Text style={styles.mensaje}>{mensaje}</Text>}
        </ScrollView>
        <ConfirmarSalir visible={confirmando} onCancelar={() => setConfirmando(false)} onConfirmar={cerrarSesion} />
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  // dentro de la franja blanca
  zona: { position: 'absolute', left: 0, right: 0, top: '19%', bottom: '35%' },
  contenido: { alignItems: 'center', paddingBottom: 24 },
  sello: { width: 50, height: 48 },
  nombre: { fontFamily: fuentes.titulo, fontSize: 28, lineHeight: 32, color: colors.cafe, marginTop: 4 },
  correo: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 24, color: colors.textoSuave },
  lista: { width: '82%', marginTop: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, borderBottomWidth: 1, borderBottomColor: '#D9D6BC' },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.texto },
  valor: { fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.textoSuave },
  salir: { marginTop: 8, width: 200, height: 77 },
  mensaje: { fontFamily: fuentes.cuerpo, fontSize: 22, color: colors.textoSuave },
});
