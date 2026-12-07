import { Image, StyleSheet, Text, View } from 'react-native';

import { BotonMancha } from '@/components/BotonMancha';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { FondoPantalla } from '@/components/FondoPantalla';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blanco.png');
const pasto = require('@/assets/images/pasto.png');
const arbol = require('@/assets/images/arbol.png');

export default function Ideas() {
  return (
    <SoloEnfocada>
    <View style={styles.raiz}>
      <FondoPantalla fuente={blanco} modo="rotado" />

      <Text style={styles.titulo}>Árbol de las Ideas</Text>

      {/* monte de pasto al pie del árbol */}
      <Image source={pasto} style={styles.pasto} resizeMode="stretch" />
      <Image source={arbol} style={styles.arbol} resizeMode="contain" />

      <BotonMancha texto="Sacudir" style={styles.boton} onPress={() => {}} />
    </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  pasto: { position: 'absolute', left: 0, width: '100%', top: '40%', aspectRatio: 412 / 252 },
  arbol: { position: 'absolute', left: '7%', width: '86%', top: '20%', aspectRatio: 1 },
  titulo: { position: 'absolute', top: '17%', width: '100%', textAlign: 'center', fontFamily: fuentes.cuerpo, fontSize: 40, lineHeight: 42, color: colors.cafe },
  boton: { position: 'absolute', right: 8, top: '60%' },
});
