import { guardar, leer } from './almacen';
import { statusDe } from './errores';
import { axiosClient } from './axiosClient';
import { cargarProgreso, limpiarProgreso } from './progreso';
import { cerrarSesion, iniciarSesion, sesionRevisada } from './sesion';
import { borrarToken, guardarToken, obtenerToken } from './tokenStorage';

// Lo que responden POST /api/auth/register y POST /api/auth/login.
export interface RespuestaAuth {
  token: string;
  usuarioId: number;
  nombre: string;
  correo: string;
}

const CLAVE_CURSO = 'sisus_curso';

export async function registrar(nombre: string, correo: string, password: string): Promise<RespuestaAuth> {
  const { data } = await axiosClient.post<RespuestaAuth>('/auth/register', { nombre, correo, password });
  await guardarToken(data.token);
  limpiarProgreso(); // cuenta nueva: empieza sin lecciones vistas
  cargarProgreso();
  return data;
}

export async function entrar(correo: string, password: string): Promise<RespuestaAuth> {
  const { data } = await axiosClient.post<RespuestaAuth>('/auth/login', { correo, password });
  await guardarToken(data.token);
  limpiarProgreso(); // por si antes entró otra cuenta en este teléfono
  cargarProgreso(); // dónde se quedó este alumno
  return data;
}

// Después de elegir el curso en la bienvenida. El curso se recuerda para la próxima vez.
export async function empezarCon(curso: number) {
  await guardar(CLAVE_CURSO, String(curso));
  iniciarSesion(curso);
}

export async function cambiarClave(actual: string, nueva: string): Promise<void> {
  await axiosClient.put('/auth/cambiar-clave', { actual, nueva });
}

export async function salir() {
  await borrarToken();
  limpiarProgreso();
  cerrarSesion();
}

// Al abrir la app: si hay token y la API lo acepta, se entra directo a Aprende.
// Si el token venció (401) se borra. Si no hay conexión pero sí hay token, se deja entrar
// igual: las lecciones están en la app, y lo que use la API avisará cuando falle.
export async function restaurarSesion() {
  const token = await obtenerToken();
  if (!token) return sesionRevisada(false);

  const curso = Number(await leer(CLAVE_CURSO)) || undefined;
  try {
    await axiosClient.get('/perfil', { timeout: 4000 }); // sin respuesta en 4 s: se entra sin esperar más
    cargarProgreso(); // dónde se quedó
    sesionRevisada(true, curso);
  } catch (e) {
    const status = statusDe(e);
    if (status === 401 || status === 404) {
      await borrarToken();
      sesionRevisada(false);
    } else {
      cargarProgreso(); // sin conexión: queda vacío y se reintenta al volver a abrir
      sesionRevisada(true, curso);
    }
  }
}
