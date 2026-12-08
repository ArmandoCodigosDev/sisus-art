import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import YoutubePlayer from 'react-native-youtube-iframe';

import { extraerIdYouTube } from './idYouTube';

export { extraerIdYouTube };

// Video de YouTube dentro de la app (react-native-youtube-iframe).
// En el navegador se usa VideoYouTube.web.tsx (un iframe): esta librería no funciona en web.
// Recibe el ID que viene de src/data/lecciones.ts (`youtubeId`) y llena el
// contenedor donde se coloque: el marco crema de VistaLeccion le da el tamaño 16:9.
export function VideoYouTube({ id, onListo }: { id: string; onListo?: () => void }) {
  const videoId = extraerIdYouTube(id);
  const [ancho, setAncho] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const medir = useCallback((e: { nativeEvent: { layout: { width: number } } }) => {
    setAncho(Math.round(e.nativeEvent.layout.width));
  }, []);

  useEffect(() => {
    if (!videoId) onListo?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  if (!videoId) return <View style={styles.caja} />;

  return (
    <View style={styles.caja} onLayout={medir}>
      {ancho > 0 && (
        <YoutubePlayer
          videoId={videoId}
          width={ancho}
          height={Math.round((ancho * 9) / 16)}
          play={false}
          onReady={() => onListo?.()}
          onError={(e: string) => {
            setError(e);
            onListo?.();
          }}
          initialPlayerParams={{ rel: false, modestbranding: true, preventFullScreen: false }}
          webViewProps={{ androidLayerType: 'hardware', allowsInlineMediaPlayback: true }}
        />
      )}
      {error && (
        <View style={styles.aviso} pointerEvents="none">
          <Text style={styles.avisoTexto}>{`No se pudo cargar el video (${error})`}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  aviso: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', padding: 4 },
  avisoTexto: { color: '#fff', fontSize: 11, textAlign: 'center' },
});
