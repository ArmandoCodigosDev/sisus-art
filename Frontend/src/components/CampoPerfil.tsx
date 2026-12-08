import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { colors, fuentes } from '@/styles/colors';

type Props = TextInputProps & { etiqueta: string; error?: string; secreto?: boolean };

// Campo de formulario con el mismo estilo de las filas de Yo (línea abajo, letra Nanum Pen).
export function CampoPerfil({ etiqueta, error, secreto, style, ...resto }: Props) {
  const [ver, setVer] = useState(false);
  return (
    <View style={styles.campo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={[styles.linea, !!error && styles.lineaError]}>
        <TextInput
          {...resto}
          secureTextEntry={secreto && !ver}
          placeholderTextColor="#BDB9A0"
          style={[styles.entrada, style]}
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
  campo: { width: '82%', marginTop: 8 },
  etiqueta: { fontFamily: fuentes.cuerpo, fontSize: 21, lineHeight: 22, color: colors.textoSuave },
  linea: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#D9D6BC' },
  lineaError: { borderBottomColor: colors.error },
  entrada: { flex: 1, fontFamily: fuentes.cuerpo, fontSize: 25, lineHeight: 28, color: colors.texto, paddingVertical: 2, paddingHorizontal: 0 },
  ver: { fontFamily: fuentes.cuerpo, fontSize: 21, color: colors.cafe },
  error: { fontFamily: fuentes.cuerpo, fontSize: 20, lineHeight: 20, color: colors.error },
});
