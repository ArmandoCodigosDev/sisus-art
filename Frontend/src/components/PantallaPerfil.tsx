import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { FondoPantalla } from '@/components/FondoPantalla';
import { SoloEnfocada } from '@/components/SoloEnfocada';
import { colors, fuentes } from '@/styles/colors';

const blanco = require('@/assets/images/fondo-blancoC.png');
const flecha = require('@/assets/images/flecha.png');

// Marco común de las secciones de «Yo»: misma franja blanca, mismas letras,
// flecha para volver a Yo y título arriba.
export function PantallaPerfil({ titulo, children }: { titulo: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <SoloEnfocada>
      <View style={styles.raiz}>
        <FondoPantalla fuente={blanco} />
        {/* flecha y título fijos: no se mueven al deslizar */}
        <View style={styles.cabecera}>
          <Pressable onPress={() => router.navigate('/perfil')} hitSlop={14} accessibilityRole="button" accessibilityLabel="Volver">
            <Image source={flecha} style={styles.flecha} resizeMode="contain" tintColor={colors.cafe} />
          </Pressable>
          <Text style={styles.titulo}>{titulo}</Text>
          <View style={styles.flecha} />
        </View>
        <ScrollView
          style={styles.zona}
          contentContainerStyle={styles.contenido}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </SoloEnfocada>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  zona: { position: 'absolute', left: 0, right: 0, top: '19%', marginTop: 55, bottom: '35%' },
  contenido: { alignItems: 'center', paddingBottom: 24 },
  cabecera: { position: 'absolute', top: '19%', marginTop: 15, left: '9%', width: '82%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flecha: { width: 34, height: 33 },
  titulo: { fontFamily: fuentes.titulo, fontSize: 24, lineHeight: 28, color: colors.cafe, textAlign: 'center' },
});
