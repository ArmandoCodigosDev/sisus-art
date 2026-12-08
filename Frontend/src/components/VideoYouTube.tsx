import { useCallback, useEffect, useState } from 'react';
import { createElement } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Texto as Text } from '@/components/Texto';
import YoutubePlayer from 'react-native-youtube-iframe';

// Saca el ID de 11 caracteres de lo que se pegue: el ID solo, un enlace
// (watch?v=, youtu.be/, /embed/, /shorts/) o incluso el <iframe> completo de YouTube.
export function extraerIdYouTube(entrada: string): string | null {
  const texto = entrada.trim();
  if (/^[\w-]{11}$/.test(texto)) return texto;
  const m = texto.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^"'\s]*&)?v=))([\w-]{11})/);
  return m ? m[1] : null;
}

// Video de YouTube dentro de la app (react-native-youtube-iframe).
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
    if (!videoId || Platform.OS === 'web') onListo?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  if (!videoId) return <View style={styles.caja} />;

  // En web (solo para probar en el navegador) basta un iframe normal.
  if (Platform.OS === 'web') {
    return createElement('iframe', {
      src: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`,
      allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture',
      allowFullScreen: true,
      style: { border: 0, width: '100%', height: '100%' },
    });
  }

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
