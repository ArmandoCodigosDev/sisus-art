import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Guardado simple de textos (SecureStore en el teléfono, localStorage en web).
const webStorage = (globalThis as { localStorage?: Storage }).localStorage;

export async function guardar(clave: string, valor: string): Promise<void> {
  if (Platform.OS === 'web') return webStorage?.setItem(clave, valor);
  await SecureStore.setItemAsync(clave, valor);
}

export async function leer(clave: string): Promise<string | null> {
  if (Platform.OS === 'web') return webStorage?.getItem(clave) ?? null;
  return SecureStore.getItemAsync(clave);
}
