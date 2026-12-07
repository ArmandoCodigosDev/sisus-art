import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { obtenerToken } from './tokenStorage';

const PUERTO = 5000;

function resolverBaseUrl(): string {
  // 1) Variable de entorno (.env): sirve para telefono fisico u otra maquina.
  const desdeEnv = process.env.EXPO_PUBLIC_API_URL;
  if (desdeEnv) return desdeEnv;

  // 2) Valor opcional en app.json > extra.apiUrl.
  const desdeConfig = Constants.expoConfig?.extra?.apiUrl;
  if (typeof desdeConfig === 'string' && desdeConfig) return desdeConfig;

  // 3) Emulador de Android: 10.0.2.2 es la PC anfitriona. El resto: localhost.
  const host = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${host}:${PUERTO}/api`;
}

export const BASE_URL = resolverBaseUrl();

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Si hay token guardado (despues del login), se manda en cada peticion.
axiosClient.interceptors.request.use(async (config) => {
  const token = await obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosClient;
