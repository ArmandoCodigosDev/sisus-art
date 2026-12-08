import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import { colors, fuentes } from '@/styles/colors';

type Props = TextInputProps & { etiqueta: string; error?: string; secreto?: boolean };

// Campo redondito para el inicio de sesión: etiqueta arriba y casilla blanda con borde café.
export function CampoCozy({ etiqueta, error, secreto, ...resto }: Props) {
  const [ver, setVer] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={[styles.caja, foco && styles.cajaFoco, !!error && styles.cajaError]}>
        <TextInput
          {...resto}
          onFocus={(e) => {
            setFoco(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFoco(false);
            resto.onBlur?.(e);
          }}
          secureTextEntry={secreto && !ver}
          placeholderTextColor="#C4BFA2"
          style={styles.entrada}
        />
        {secreto && (
          <Pressable onPress={() => setVer(!ver)} hitSlop={10} accessibilityRole="button">
            <Text style={styles.ver}>{ver ? 'Ocultar' : 'Ver'}</Text>
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  campo: { width: '84%', marginTop: 10 },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 21, lineHeight: 22, color: colors.cafe, marginLeft: 8, marginBottom: 2 },
  caja: { flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 16, borderRadius: 24, backgroundColor: '#FFFDF2', borderWidth: 2, borderColor: '#E3DBB8' },
  cajaFoco: { borderColor: '#8CCFA2' },
  cajaError: { borderColor: colors.error },
  entrada: { flex: 1, fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.texto, paddingVertical: 0, outlineStyle: 'none' } as never,
  ver: { fontFamily: fuentes.cuerpo, fontSize: 21, color: colors.cafe },
  error: { fontFamily: fuentes.cuerpo, fontSize: 20, lineHeight: 20, color: colors.error, marginLeft: 10, marginTop: 2 },
});
