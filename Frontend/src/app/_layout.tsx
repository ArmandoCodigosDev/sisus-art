import { Mynerve_400Regular } from '@expo-google-fonts/mynerve';
import { Micro5_400Regular } from '@expo-google-fonts/micro-5';
import { NanumPenScript_400Regular } from '@expo-google-fonts/nanum-pen-script';
import { Handlee_400Regular } from '@expo-google-fonts/handlee';
import { useFonts } from 'expo-font';
import { Tabs, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, ImageBackground, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { MenuInferior } from '@/components/MenuInferior';
import { usePapelTapando } from '@/services/estadoPapel';

SplashScreen.preventAutoHideAsync();

const madera = require('@/assets/images/fondo-cafe.png');
const pataCafe = require('@/assets/images/pata-cafe.png');
const manchasCafe = require('@/assets/images/manchas-cafe.png');
const linea = require('@/assets/images/linea-cafe.png');

export default function RootLayout() {
  const ruta = usePathname();
  const papelTapando = usePapelTapando();
  const ocultarLogo = ruta.startsWith('/cargando') || ruta.startsWith('/bienvenida') || papelTapando; // mientras el papel tapa, sin logo
  const pantallaCompleta = ruta.startsWith('/leccion') || ruta.startsWith('/cargando') || ruta.startsWith('/bienvenida'); // tienen su propia decoración
  const [fuentesListas] = useFonts({ Mynerve_400Regular, Micro5_400Regular, NanumPenScript_400Regular, Handlee_400Regular });

  useEffect(() => {
    if (fuentesListas) SplashScreen.hideAsync();
  }, [fuentesListas]);

  if (!fuentesListas) return null;

  return (
    <ImageBackground source={madera} style={styles.raiz} resizeMode="cover">
      <StatusBar style="light" />
      {/* huellas de la madera: van debajo del menú; la grande queda en la esquina inferior derecha */}
      <Image source={pataCafe} style={styles.pata} resizeMode="contain" pointerEvents="none" />
      <Image source={manchasCafe} style={styles.manchas} resizeMode="contain" pointerEvents="none" />
      <Tabs
        tabBar={(props) => <MenuInferior {...props} />}
        screenOptions={{ headerShown: false, animation: 'fade', sceneStyle: { backgroundColor: 'transparent' } }}
      >
        <Tabs.Screen name="bienvenida" options={{ title: 'Inicio de sesión', animation: 'none' }} />
        <Tabs.Screen name="index" options={{ title: 'Aprende' }} />
        <Tabs.Screen name="cursos" options={{ title: 'Cursos' }} />
        <Tabs.Screen name="ideas" options={{ title: 'Ideas' }} />
        <Tabs.Screen name="perfil" options={{ title: 'Yo' }} />
        {/* secciones de Yo: sin botón en el menú (Yo sigue resaltado) */}
        <Tabs.Screen name="perfil-editar" options={{ title: 'Editar perfil' }} />
        <Tabs.Screen name="perfil-clave" options={{ title: 'Cambiar contraseña' }} />
        <Tabs.Screen name="perfil-ayuda" options={{ title: 'Ayuda' }} />
        <Tabs.Screen name="perfil-acerca" options={{ title: 'Acerca de' }} />
        {/* carga y lección: son rutas más, pero MenuInferior no les dibuja botón; el papel de la carga hace la transición */}
        <Tabs.Screen name="cargando" options={{ title: 'Cargando', animation: 'none' }} />
        <Tabs.Screen name="leccion" options={{ title: 'Lección', animation: 'none' }} />
      </Tabs>
      {/* cuerda: va encima de la franja de color, como en Figma */}
      {!pantallaCompleta && !papelTapando && <Image source={linea} style={styles.cuerda} resizeMode="contain" pointerEvents="none" />}
      {!ocultarLogo && <Logo />}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#E0BE8E', overflow: 'hidden' },
  pata: { position: 'absolute', right: -6, bottom: 158, width: 215, height: 144 },
  manchas: { position: 'absolute', left: 0, bottom: 150, width: 34, height: 76 },
  cuerda: { position: 'absolute', top: -6, right: -8, width: '72%', aspectRatio: 308 / 161 },
});
