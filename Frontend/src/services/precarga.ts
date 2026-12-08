import { Asset } from 'expo-asset';

// Imágenes de cada pantalla: se descargan/leen antes de abrir el papel de carga
// para que al abrirse ya estén listas y no "aparezcan de la nada".
export const IMAGENES_LECCION = [
  require('@/assets/images/fondo-beige.png'),
  require('@/assets/images/lineas.png'),
  require('@/assets/images/flecha.png'),
  require('@/assets/images/huella-beige.png'),
  require('@/assets/images/manchas.png'),
  require('@/assets/images/btn-mancha.png'),
  require('@/assets/images/papel.png'),
];

export const IMAGENES_APRENDE = [
  require('@/assets/images/fondo-verde.png'),
  require('@/assets/images/Libreta.png'),
  require('@/assets/images/sello-small.png'),
  require('@/assets/images/btn-mancha.png'),
  require('@/assets/images/Menu-fondo.png'),
];

export async function precargar(imagenes: number[]): Promise<void> {
  try {
    await Promise.all(imagenes.map((m) => Asset.fromModule(m).downloadAsync()));
  } catch {
    // si falla alguna, se sigue igual (se verá al cargar como siempre)
  }
}
