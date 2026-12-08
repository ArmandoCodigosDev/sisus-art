import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { BotonMancha } from '@/components/BotonMancha';
import { FondoPantalla } from '@/components/FondoPantalla';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { borrarToken } from '@/services/tokenStorage';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blanco.png');
const sello = require('@/assets/images/sello-small.png');

// TODO: leer nombre y correo de la sesión (login / JWT).
const USUARIO = { nombre: 'Kristell', correo: 'kristell@correo.com' };

const OPCIONES = [
  { id: 'perfil', texto: 'Editar perfil' },
  { id: 'clave', texto: 'Cambiar contraseña' },
  { id: 'idioma', texto: 'Idioma', valor: 'Español' },
  { id: 'ayuda', texto: 'Ayuda' },
  { id: 'acerca', texto: 'Acerca de Sisus Art' },
];

export default function Perfil() {
  const [avisos, setAvisos] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const cerrarSesion = async () => {
    await borrarToken();
    setMensaje('Sesión cerrada'); // TODO: navegar a la pantalla de inicio de sesión
  };

  return (
    <SoloEnfocada>
      <View style={styles.raiz}>
        <FondoPantalla fuente={blanco} modo="rotado" />
        <ScrollView style={styles.zona} contentContainerStyle={styles.contenido} showsVerticalScrollIndicator={false}>
          <Image source={sello} style={styles.sello} resizeMode="contain" tintColor={colors.cafeOscuro} />
          <Text style={styles.nombre}>{USUARIO.nombre}</Text>
          <Text style={styles.correo}>{USUARIO.correo}</Text>

          <View style={styles.lista}>
            {OPCIONES.map((o) => (
              <Pressable key={o.id} style={styles.fila}>
                <Text style={styles.etiqueta}>{o.texto}</Text>
                <Text style={styles.valor}>{o.valor ?? '›'}</Text>
              </Pressable>
            ))}
            <View style={styles.fila}>
              <Text style={styles.etiqueta}>Notificaciones</Text>
              <Switch
                value={avisos}
                onValueChange={setAvisos}
                trackColor={{ false: colors.tan, true: colors.cafe }}
                thumbColor={colors.crema}
              />
            </View>
          </View>

          <BotonMancha texto="Cerrar sesión" tamanoTexto={30} style={styles.salir} onPress={cerrarSesion} />
          {mensaje !== '' && <Text style={styles.mensaje}>{mensaje}</Text>}
        </ScrollView>
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  // dentro de la franja blanca
  zona: { position: 'absolute', left: 0, right: 0, top: '15%', bottom: '28%' },
  contenido: { alignItems: 'center', paddingBottom: 24 },
  sello: { width: 72, height: 70 },
  nombre: { fontFamily: fuentes.titulo, fontSize: 28, lineHeight: 32, color: colors.cafe, marginTop: 4 },
  correo: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 24, color: colors.textoSuave },
  lista: { width: '82%', marginTop: 12 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 38, borderBottomWidth: 1, borderBottomColor: '#D9D6BC' },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.texto },
  valor: { fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.textoSuave },
  salir: { marginTop: 12 },
  mensaje: { fontFamily: fuentes.cuerpo, fontSize: 22, color: colors.textoSuave },
});
