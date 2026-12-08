import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';

import { BotonMancha } from '@/components/BotonMancha';
import { CampoPerfil } from '@/components/CampoPerfil';
import { PantallaPerfil } from '@/components/PantallaPerfil';
import { mensajeDeError } from '@/services/errores';
import { apodoValido, cargarPerfil, COLORES_SELLO, correoValido, DatosPerfil, guardarPerfil, PERFIL_INICIAL } from '@/services/perfil';
import { colors, fuentes } from '@/styles/colors';

const sello = require('@/assets/images/sello-small.png');

export default function EditarPerfil() {
  const [datos, setDatos] = useState<DatosPerfil>(PERFIL_INICIAL);
  const [errores, setErrores] = useState<Partial<Record<keyof DatosPerfil, string>>>({});
  const [mensaje, setMensaje] = useState('');
  const [cargado, setCargado] = useState(false); // no se guarda hasta tener los datos de la API
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarPerfil()
      .then((p) => {
        setDatos(p);
        setCargado(true);
      })
      .catch((e) => setMensaje(mensajeDeError(e, 'No se pudo cargar tu perfil')));
  }, []);

  const cambiar = <K extends keyof DatosPerfil>(k: K, v: DatosPerfil[K]) => {
    setDatos((d) => ({ ...d, [k]: v }));
    setMensaje('');
  };

  const guardar = async () => {
    if (!cargado || guardando) return;
    const e: typeof errores = {};
    if (!datos.nombre.trim()) e.nombre = 'Escribe tu nombre';
    if (datos.apodo && !apodoValido(datos.apodo)) e.apodo = '3 a 20 letras, números, punto o guion bajo'; // el apodo es opcional
    if (!correoValido(datos.correo.trim())) e.correo = 'Escribe un correo válido';
    setErrores(e);
    if (Object.keys(e).length) return;

    setGuardando(true);
    try {
      setDatos(await guardarPerfil(datos)); // PUT /api/perfil
      setMensaje('Cambios guardados');
    } catch (err) {
      const texto = mensajeDeError(err, 'No se pudieron guardar los cambios');
      // la API dice cuál está repetido: se marca en su campo
      if (texto.includes('apodo')) setErrores({ apodo: texto });
      else if (texto.includes('correo')) setErrores({ correo: texto });
      else setMensaje(texto);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <PantallaPerfil titulo="Editar perfil">
      <Image source={sello} style={styles.sello} resizeMode="contain" tintColor={COLORES_SELLO[datos.sello]} />
      <View style={styles.colores}>
        {COLORES_SELLO.map((c, i) => (
          <Pressable
            key={c}
            onPress={() => cambiar('sello', i)}
            accessibilityRole="button"
            accessibilityLabel={`Color ${i + 1}`}
            style={[styles.punto, { backgroundColor: c }, datos.sello === i && styles.puntoElegido]}
          />
        ))}
      </View>

      <CampoPerfil etiqueta="Nombre" value={datos.nombre} onChangeText={(t) => cambiar('nombre', t)} error={errores.nombre} maxLength={30} />
      <CampoPerfil
        etiqueta="Apodo (nickname)"
        value={datos.apodo}
        onChangeText={(t) => cambiar('apodo', t.replace(/\s/g, ''))}
        error={errores.apodo}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
      />
      <CampoPerfil
        etiqueta="Correo"
        value={datos.correo}
        onChangeText={(t) => cambiar('correo', t)}
        error={errores.correo}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <CampoPerfil etiqueta="Sobre mí" value={datos.bio} onChangeText={(t) => cambiar('bio', t)} placeholder="Cuéntanos algo de ti…" maxLength={80} />
      
      <BotonMancha texto={guardando ? 'Guardando…' : 'Guardar'} tamanoTexto={guardando ? 28 : 34} style={styles.guardar} onPress={guardar} />
      {mensaje !== '' && <Text style={styles.mensaje}>{mensaje}</Text>}
    </PantallaPerfil>
  );
}

const styles = StyleSheet.create({
  sello: { width: 46, height: 44 },
  pista: { fontFamily: fuentes.cuerpo, fontSize: 21, lineHeight: 22, color: colors.textoSuave },
  colores: { flexDirection: 'row', gap: 12, marginTop: 4, marginBottom: 4 },
  punto: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  puntoElegido: { borderColor: colors.cafe, transform: [{ scale: 1.15 }] },
  contador: { width: '82%', textAlign: 'right', fontFamily: fuentes.cuerpo, fontSize: 18, color: colors.textoSuave },
  guardar: { marginTop: 6, width: 170, height: 66 },
  mensaje: { fontFamily: fuentes.cuerpo, fontSize: 24, color: colors.cafe },
});
