import { StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/styles/colors';

interface PantallaVaciaProps {
  titulo: string;
}

// Pantalla temporal: reemplazala con tu diseno.
export default function PantallaVacia({ titulo }: PantallaVaciaProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.centro}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.texto}>Pantalla pendiente</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  titulo: { fontSize: 24, fontWeight: '700', color: colors.texto },
  texto: { fontSize: 16, color: colors.textoSuave },
});
