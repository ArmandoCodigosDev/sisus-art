import { Children, ReactNode } from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';

import { fuentes } from '@/styles/colors';

// Nanum Pen Script (la letra del cuerpo) no trae letras con acento, ñ, ¿ ni ¡.
// Este Text pone esas letras con Handlee, a un tamaño menor para que no se note la diferencia.
const ACENTUADAS = /([áéíóúñüÁÉÍÓÚÑÜ¿¡]+)/;
const ESCALA = 0.74;

export function Texto({ style, children, ...resto }: TextProps) {
  const plano = StyleSheet.flatten(style) ?? {};
  if (plano.fontFamily !== fuentes.cuerpo) return <Text style={style} {...resto}>{children}</Text>;
  const tam = (plano.fontSize as number) ?? 14;
  const acento = { fontFamily: fuentes.acentos, fontSize: Math.round(tam * ESCALA) };
  const partir = (nodo: ReactNode): ReactNode =>
    typeof nodo === 'string' || typeof nodo === 'number'
      ? String(nodo)
          .split(ACENTUADAS)
          .map((t, i) => (i % 2 ? <Text key={i} style={acento}>{t}</Text> : t))
      : nodo;
  return (
    <Text style={style} {...resto}>
      {Children.map(children, partir)}
    </Text>
  );
}
