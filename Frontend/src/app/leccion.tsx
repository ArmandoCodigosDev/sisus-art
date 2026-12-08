import { useLocalSearchParams, useRouter } from 'expo-router';

import { SoloEnfocada } from '@/components/SoloEnfocada';
import { VistaLeccion } from '@/components/VistaLeccion';
import { LECCIONES } from '@/data/lecciones';

// Ruta: /leccion?id=1  (se abre desde Aprende; "Volver" regresa a la pantalla anterior)
export default function Leccion() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const leccion = LECCIONES.find((l) => String(l.id) === id) ?? LECCIONES[0];

  return (
    <SoloEnfocada>
      <VistaLeccion
        leccion={leccion}
        onVolver={() => (router.canGoBack() ? router.back() : router.navigate('/'))}
        onSeleccionar={(nuevo) => router.setParams({ id: String(nuevo) })}
      />
    </SoloEnfocada>
  );
}
