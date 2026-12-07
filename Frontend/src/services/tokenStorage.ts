import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CLAVE_TOKEN = 'sisus_token';

// SecureStore no existe en web, ahi se usa localStorage (solo para desarrollo).
const webStorage = (globalThis as { localStorage?: Storage }).localStorage;

export async function guardarToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webStorage?.setItem(CLAVE_TOKEN, token);
    return;
  }
  await SecureStore.setItemAsync(CLAVE_TOKEN, token);
}

export async function obtenerToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webStorage?.getItem(CLAVE_TOKEN) ?? null;
  }
  return SecureStore.getItemAsync(CLAVE_TOKEN);
}

export async function borrarToken(): Promise<void> {
  if (Platform.OS === 'web') {
    webStorage?.removeItem(CLAVE_TOKEN);
    return;
  }
  await SecureStore.deleteItemAsync(CLAVE_TOKEN);
}
