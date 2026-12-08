import { Platform } from 'react-native';

import { guardar, leer } from '@/services/almacen';

// Tiempo que debe esperar el árbol antes de dar otra idea.
export const ESPERA_MS = 5 * 60 * 1000;

const CLAVE_PROXIMO = 'sisus_arbol_proximo';
const CLAVE_AVISO = 'sisus_arbol_aviso';
const CANAL = 'arbol';
const CLAVE_AVISOS = 'sisus_avisos';

/** Preferencia del interruptor «Notificaciones» de Yo (por defecto, activadas). */
export async function avisosActivados(): Promise<boolean> {
  return (await leer(CLAVE_AVISOS)) !== '0';
}

export async function guardarAvisos(activos: boolean): Promise<void> {
  await guardar(CLAVE_AVISOS, activos ? '1' : '0');
  if (!activos) await cancelarAviso();
}

type Notif = typeof import('expo-notifications');

// expo-notifications se carga solo cuando se necesita y con protección:
// en Expo Go (Android) su módulo nativo no existe y antes tumbaba toda la app.
// Ahí la espera de 5 min funciona igual, solo que sin aviso.
let cache: Notif | null | undefined;
function notif(): Notif | null {
  if (Platform.OS === 'web') return null;
  if (cache !== undefined) return cache;
  try {
    const n = require('expo-notifications') as Notif;
    // Si la app está abierta cuando llega el aviso, igual se muestra.
    n.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
    });
    cache = n;
  } catch {
    cache = null;
  }
  return cache;
}

/** Momento (ms) en que el árbol vuelve a estar disponible; 0 si ya lo está. */
export async function obtenerProximo(): Promise<number> {
  const t = Number(await leer(CLAVE_PROXIMO));
  return Number.isFinite(t) && t > Date.now() ? t : 0;
}

async function permitirAvisos(Notifications: Notif): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Árbol de las Ideas',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const actual = await Notifications.getPermissionsAsync();
  if (actual.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Empieza la espera, la guarda y programa el aviso "el árbol ya está listo". */
export async function iniciarEspera(): Promise<number> {
  const avisar = await avisosActivados();
  const proximo = Date.now() + ESPERA_MS;
  await guardar(CLAVE_PROXIMO, String(proximo));
  const Notifications = notif();
  if (!Notifications) return proximo;
  try {
    const anterior = await leer(CLAVE_AVISO);
    if (anterior) await Notifications.cancelScheduledNotificationAsync(anterior);
    if (avisar && (await permitirAvisos(Notifications))) {
      const id = await Notifications.scheduleNotificationAsync({
        content: { title: 'El Árbol de las Ideas ya está listo 🌳', body: 'Mamá dice: ven a sacudirlo para una nueva idea.' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: ESPERA_MS / 1000, channelId: CANAL },
      });
      await guardar(CLAVE_AVISO, id);
    }
  } catch {
    // sin permiso o sin soporte (p. ej. Expo Go): la espera funciona igual, solo no hay aviso
  }
  return proximo;
}

/** Cancela el aviso pendiente (por ejemplo si el usuario apaga las notificaciones). */
export async function cancelarAviso(): Promise<void> {
  const Notifications = notif();
  if (!Notifications) return;
  try {
    const id = await leer(CLAVE_AVISO);
    if (id) await Notifications.cancelScheduledNotificationAsync(id);
  } catch {}
}

export function formatear(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
