import Constants from 'expo-constants';
import { Image, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { PantallaPerfil } from '@/components/PantallaPerfil';
import { colors, fuentes } from '@/styles/colors';

const sello = require('@/assets/images/sello-small.png');

export default function Acerca() {
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <PantallaPerfil titulo="Acerca de Sisus Art">
      <Image source={sello} style={styles.sello} resizeMode="contain" tintColor={colors.cafeOscuro} />
      <Text style={styles.nombre}>Sisus Art</Text>
      <Text style={styles.version}>Versión {version}</Text>
      <View style={styles.caja}>
        <Text style={styles.texto}>
          Sisus Art es un lugar tranquilo para aprender arte a tu ritmo. Está inspirada en Mamá, una gata calmada y dormilona que aparece en los logos y los íconos.
        </Text>
        <Text style={styles.texto}>
          Aquí encuentras lecciones en video de otros artistas de YouTube, cursos de acuarela, óleo, dibujo y acrílico, y un árbol que te regala ideas para tu próximo dibujo. Los videos pertenecen a sus creadores.
        </Text>
        <Text style={styles.texto}>Hecho con cariño para que crear se sienta como estar en casa.</Text>
      </View>
    </PantallaPerfil>
  );
}

const styles = StyleSheet.create({
  sello: { width: 64, height: 62 },
  nombre: { fontFamily: fuentes.titulo, fontSize: 26, lineHeight: 30, color: colors.cafe },
  version: { fontFamily: fuentes.cuerpo, fontSize: 21, lineHeight: 22, color: colors.textoSuave },
  caja: { width: '82%', marginTop: 8, gap: 6 },
  texto: { fontFamily: fuentes.cuerpo, fontSize: 24, lineHeight: 25, color: colors.texto, textAlign: 'center' },
});
