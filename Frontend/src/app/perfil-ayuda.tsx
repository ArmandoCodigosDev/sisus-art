import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { BotonMancha } from '@/components/BotonMancha';
import { PantallaPerfil } from '@/components/PantallaPerfil';
import { colors, fuentes } from '@/styles/colors';

const CORREO_AYUDA = 'ayuda@sisusart.app'; // TODO: poner el correo real de soporte

const PREGUNTAS = [
  { p: '¿Cómo empiezo una lección?', r: 'En Aprende elige una unidad, toca una lección o pulsa «Iniciar». Se abrirá el video de la lección.' },
  { p: '¿Cómo cambio de unidad?', r: 'Toca las pestañas 1, 2 o 3 de la libreta. La pestaña seleccionada se ve del color de la hoja.' },
  { p: '¿Qué es el Árbol de las Ideas?', r: 'En Ideas sacudes el árbol y cae una hoja con una palabra para inspirar tu próximo dibujo. Después debe descansar 5 minutos.' },
  { p: '¿Cómo recibo el aviso del árbol?', r: 'Activa «Notificaciones» en Yo y acepta el permiso. Te avisaremos cuando el árbol pueda sacudirse otra vez.' },
  { p: 'Olvidé mi contraseña', r: 'Entra a Yo → Cambiar contraseña. Si no puedes entrar a tu cuenta, escríbenos y te ayudamos.' },
  { p: 'El video no carga', r: 'Revisa tu conexión a internet y vuelve a entrar a la lección. Si sigue igual, cuéntanos en el correo de ayuda.' },
];

export default function Ayuda() {
  const [abierta, setAbierta] = useState<number | null>(0);
  return (
    <PantallaPerfil titulo="Ayuda">
      <Text style={styles.intro}>Preguntas frecuentes</Text>
      <View style={styles.lista}>
        {PREGUNTAS.map((q, i) => (
          <Pressable key={q.p} style={styles.item} onPress={() => setAbierta(abierta === i ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: abierta === i }}>
            <View style={styles.fila}>
              <Text style={styles.pregunta}>{q.p}</Text>
              <Text style={styles.valor}>{abierta === i ? '⌃' : '›'}</Text>
            </View>
            {abierta === i && <Text style={styles.respuesta}>{q.r}</Text>}
          </Pressable>
        ))}
      </View>
      <Text style={styles.intro}>¿Sigues con dudas?</Text>
      <BotonMancha
        texto="Escríbenos"
        tamanoTexto={32}
        style={styles.boton}
        onPress={() => Linking.openURL(`mailto:${CORREO_AYUDA}?subject=Ayuda%20Sisus%20Art`).catch(() => {})}
      />
    </PantallaPerfil>
  );
}

const styles = StyleSheet.create({
  intro: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 26, color: colors.textoSuave, marginTop: 6 },
  lista: { width: '82%' },
  item: { borderBottomWidth: 1, borderBottomColor: '#D9D6BC', paddingVertical: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pregunta: { flex: 1, fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.texto },
  valor: { fontFamily: fuentes.cuerpo, fontSize: 25, color: colors.textoSuave, marginLeft: 8 },
  respuesta: { fontFamily: fuentes.cuerpo, fontSize: 22, lineHeight: 23, color: colors.textoSuave, marginTop: 2, marginBottom: 4 },
  boton: { width: 200, height: 77 },
});
