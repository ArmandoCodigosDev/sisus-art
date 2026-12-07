import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

type Props = {
  fuente: ImageSourcePropType;
  /** 'forma': el PNG ya trae la diagonal (verde, azul). 'rotado': PNG rectangular (blanco) que se inclina por código. */
  modo?: 'forma' | 'rotado';
};

// Fondo de color de la pantalla. La madera la pone el _layout.
export function FondoPantalla({ fuente, modo = 'forma' }: Props) {
  if (modo === 'rotado') {
    return (
      <View style={styles.contenedor} pointerEvents="none">
        <View style={styles.franja}>
          <Image source={fuente} style={styles.rellenar} resizeMode="cover" />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.contenedor} pointerEvents="none">
      <Image source={fuente} style={styles.imagen} resizeMode="stretch" />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  rellenar: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  imagen: { position: 'absolute', left: 0, right: 0, top: '9%', height: '66%', width: '100%' },
  franja: {
    position: 'absolute',
    left: -120,
    right: -120,
    top: '12%',
    height: '58%',
    overflow: 'hidden',
    transform: [{ rotate: '-5deg' }],
  },
});
