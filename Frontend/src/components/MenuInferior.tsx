import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import { SvgXml } from 'react-native-svg';

import { iconAprende, iconCursos, iconIdeas, iconYo } from '@/assets/icons/iconos';
import { usePapelTapando } from '@/services/estadoPapel';
import { colors, fuentes } from '@/styles/colors';

const losaMenu = require('@/assets/images/Menu-fondo.png');

const ICONO = 52; // caja fija: todos los iconos y textos quedan alineados

const ITEMS: Record<string, { etiqueta: string; svg: string; ancho: number; alto: number }> = {
  index: { etiqueta: 'Aprende', svg: iconAprende, ancho: 44, alto: 52 },
  cursos: { etiqueta: 'Cursos', svg: iconCursos, ancho: 50, alto: 48 },
  ideas: { etiqueta: 'Ideas', svg: iconIdeas, ancho: 52, alto: 47 },
  perfil: { etiqueta: 'Yo', svg: iconYo, ancho: 50, alto: 50 },
};

// Menú inferior: el papel rasgado va a su tamaño natural, ancho de borde a borde,
// pegado abajo y recortado por la pantalla (como en Figma). Los botones van alineados en una sola fila.
export function MenuInferior({ state, navigateToTab }: BottomTabBarProps) {
  const actual = state.routes[state.index]?.name ?? '';
  const papelTapando = usePapelTapando();
  if (actual === 'bienvenida' || actual === 'cargando' || actual === 'leccion' || papelTapando) return null; // carga y lecciones van sin menú
  return (
    <View style={styles.raiz} pointerEvents="box-none">
      <Image source={losaMenu} style={styles.papel} resizeMode="stretch" pointerEvents="none" />
      <View style={styles.fila}>
        {state.routes.map((ruta, i) => {
          const item = ITEMS[ruta.name];
          if (!item) return null;
          // la pantalla de lección cuenta como "Aprende"
          const activo = actual === ruta.name || (ruta.name === 'index' && actual === 'leccion') ||
            (ruta.name === 'perfil' && actual.startsWith('perfil-'));
          const color = activo ? colors.cafe : colors.tan;
          const xml = item.svg.replace(/#CFCDB3/g, color);
          return (
            <Pressable
              key={ruta.key}
              style={styles.item}
              accessibilityRole="button"
              accessibilityLabel={item.etiqueta}
              onPress={() => navigateToTab(ruta.key)}
            >
              <View style={styles.caja}>
                <SvgXml xml={xml} width={item.ancho} height={item.alto} />
              </View>
              <Text style={[styles.etiqueta, { color: activo ? colors.cafe : colors.mancha }]}>{item.etiqueta}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // contenedor flotante: las pantallas llegan hasta abajo y el menú queda encima
  raiz: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 270, overflow: 'hidden' },
  papel: { position: 'absolute', left: '-14%', width: '140%', top: 86, aspectRatio: 472 / 346 },
  fila: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 46, paddingTop: 188 },
  item: { alignItems: 'center', width: 72 },
  caja: { width: ICONO, height: ICONO, alignItems: 'center', justifyContent: 'center' },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 18, lineHeight: 20, marginTop: 2 },
});
