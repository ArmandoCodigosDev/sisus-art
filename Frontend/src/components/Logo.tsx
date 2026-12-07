import { Image, StyleSheet } from 'react-native';

// Logo exportado de Figma (LogoSisus.svg) rasterizado a PNG 3x.
export function Logo() {
  return <Image source={require('@/assets/images/logo-sisus.png')} style={styles.logo} resizeMode="contain" pointerEvents="none" />;
}

const styles = StyleSheet.create({
  logo: { position: 'absolute', top: 44, left: 14, width: 118, height: 62 },
});
