import { Image, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { colors, fuentes } from '@/styles/colors';

// btn-mancha.svg usa filtros de ruido que react-native-svg no dibuja,
// por eso se usa el PNG exportado (btn-mancha.png + btn-mancha@3x.png).
const mancha = require('@/assets/images/btn-mancha.png');

type Props = { texto: string; onPress?: () => void; style?: StyleProp<ViewStyle>; tamanoTexto?: number };

// Tamaño por defecto 230x89 (proporción 281:109 del SVG). Se puede cambiar con `style`.
export function BotonMancha({ texto, onPress, style, tamanoTexto = 46 }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.boton, style, pressed && { opacity: 0.8 }]}>
      <Image source={mancha} style={styles.imagen} resizeMode="contain" />
      <Text style={[styles.texto, { fontSize: tamanoTexto, lineHeight: tamanoTexto + 4 }]}>{texto}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: { width: 230, height: 89, alignItems: 'center', justifyContent: 'center' },
  imagen: { position: 'absolute', width: '100%', height: '100%' },
  texto: { fontFamily: fuentes.cuerpo, fontSize: 46, lineHeight: 50, color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.12)', textShadowRadius: 2 },
});
