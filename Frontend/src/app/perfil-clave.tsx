import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { BotonMancha } from '@/components/BotonMancha';
import { CampoPerfil } from '@/components/CampoPerfil';
import { PantallaPerfil } from '@/components/PantallaPerfil';
import { cambiarClave } from '@/services/authService';
import { mensajeDeError } from '@/services/errores';
import { colors, fuentes } from '@/styles/colors';

const REGLAS = [
  { texto: 'Mínimo 8 caracteres', ok: (s: string) => s.length >= 8 },
  { texto: 'Una letra mayúscula', ok: (s: string) => /[A-ZÁÉÍÓÚÑ]/.test(s) },
  { texto: 'Un número', ok: (s: string) => /\d/.test(s) },
];

export default function CambiarClave() {
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [errores, setErrores] = useState<{ actual?: string; nueva?: string; repetir?: string }>({});
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    if (guardando) return;
    const e: typeof errores = {};
    if (!actual) e.actual = 'Escribe tu contraseña actual';
    if (!REGLAS.every((r) => r.ok(nueva))) e.nueva = 'La nueva contraseña no cumple las reglas';
    else if (nueva === actual) e.nueva = 'Debe ser distinta a la actual';
    if (repetir !== nueva) e.repetir = 'Las contraseñas no coinciden';
    setErrores(e);
    setMensaje('');
    if (Object.keys(e).length) return;

    setGuardando(true);
    try {
      await cambiarClave(actual, nueva); // PUT /api/auth/cambiar-clave (la API revisa la contraseña actual)
    } catch (err) {
      const texto = mensajeDeError(err, 'No se pudo cambiar la contraseña');
      if (texto.includes('actual no es correcta')) setErrores({ actual: texto });
      else setMensaje(texto);
      return;
    } finally {
      setGuardando(false);
    }
    setActual('');
    setNueva('');
    setRepetir('');
    setMensaje('Contraseña actualizada');
  };

  return (
    <PantallaPerfil titulo="Cambiar contraseña">
      <CampoPerfil etiqueta="Contraseña actual" secreto value={actual} onChangeText={setActual} error={errores.actual} autoCapitalize="none" />
      <CampoPerfil etiqueta="Nueva contraseña" secreto value={nueva} onChangeText={setNueva} error={errores.nueva} autoCapitalize="none" />
      <CampoPerfil etiqueta="Repite la nueva contraseña" secreto value={repetir} onChangeText={setRepetir} error={errores.repetir} autoCapitalize="none" />

      {REGLAS.map((r) => (
        <Text key={r.texto} style={[styles.regla, r.ok(nueva) && styles.reglaOk]}>
          {r.ok(nueva) ? '✓ ' : '• '}
          {r.texto}
        </Text>
      ))}

      <BotonMancha texto={guardando ? 'Guardando…' : 'Guardar'} tamanoTexto={guardando ? 28 : 34} style={styles.guardar} onPress={guardar} />
      {mensaje !== '' && <Text style={styles.mensaje}>{mensaje}</Text>}
    </PantallaPerfil>
  );
}

const styles = StyleSheet.create({
  regla: { width: '82%', fontFamily: fuentes.cuerpo, fontSize: 21, lineHeight: 22, color: colors.textoSuave },
  reglaOk: { color: '#4FA36B' },
  guardar: { marginTop: 8, width: 190, height: 74 },
  mensaje: { fontFamily: fuentes.cuerpo, fontSize: 24, color: colors.cafe },
});
