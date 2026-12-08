import { useEffect, useRef } from 'react';
import { Animated, Easing, ImageBackground, Platform, Pressable, StyleSheet, View } from 'react-native';

import { BotonMancha } from '@/components/BotonMancha';
import { Texto as Text } from '@/components/Texto';
import { colors, fuentes } from '@/styles/colors';

const papel = require('@/assets/images/papel-ventana.png');
const nativo = Platform.OS !== 'web';

// Ventana para confirmar que se quiere cerrar sesión (hoja crema sobre fondo atenuado).
export function ConfirmarSalir({ visible, onCancelar, onConfirmar, titulo = '¿Seguro que quieres salir?', texto = 'Tendrás que volver a iniciar sesión.', si = 'Sí, salir' }: { visible: boolean; onCancelar: () => void; onConfirmar: () => void; titulo?: string; texto?: string; si?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: visible ? 1 : 0, duration: visible ? 260 : 160, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start();
  }, [visible, v]);

  return (
    <Animated.View style={[styles.fondo, { opacity: v }]} pointerEvents={visible ? 'auto' : 'none'}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onCancelar} accessibilityLabel="Cerrar ventana" />
      <Animated.View style={[styles.tarjeta, { transform: [{ rotate: '-8deg' }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
        <ImageBackground source={papel} resizeMode="stretch" style={styles.papel}>
          <View style={styles.inclinado}>
        <Text style={styles.titulo}>{titulo}</Text>
        <Text style={styles.texto}>{texto}</Text>
        <View style={styles.botones}>
          <Pressable onPress={onCancelar} hitSlop={10} accessibilityRole="button">
            <Text style={styles.cancelar}>Cancelar</Text>
          </Pressable>
          <BotonMancha texto={si} tamanoTexto={30} onPress={onConfirmar} style={styles.siBoton} />
        </View>
          </View>
        </ImageBackground>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fondo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(74, 51, 32, 0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  tarjeta: { width: '88%', aspectRatio: 472 / 346 },
  papel: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  inclinado: { width: '66%', marginTop: 8, alignItems: 'center', transform: [{ rotate: '15deg' }] }, // misma inclinación que el papel
  titulo: { fontFamily: fuentes.titulo, fontSize: 20, lineHeight: 25, color: colors.cafe, textAlign: 'center' },
  texto: { fontFamily: fuentes.cuerpo, fontSize: 23, lineHeight: 24, color: colors.textoSuave, textAlign: 'center', marginTop: 4 },
  botones: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 10 },
  cancelar: { fontFamily: fuentes.cuerpo, fontSize: 28, lineHeight: 30, color: colors.cafe, textDecorationLine: 'underline', marginLeft: 8 },
  siBoton: { width: 140, height: 54 },
});
