import { createElement, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { extraerIdYouTube } from './idYouTube';

export { extraerIdYouTube };

// Versión para el navegador (solo para probar en web): un iframe normal de YouTube.
// Expo usa este archivo en web en lugar de VideoYouTube.tsx, así no se carga
// react-native-youtube-iframe, que en web pide un paquete que no está instalado.
export function VideoYouTube({ id, onListo }: { id: string; onListo?: () => void }) {
  const videoId = extraerIdYouTube(id);

  useEffect(() => {
    onListo?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  if (!videoId) return <View style={styles.caja} />;

  return createElement('iframe', {
    src: `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`,
    allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture',
    allowFullScreen: true,
    style: { border: 0, width: '100%', height: '100%' },
  });
}

const styles = StyleSheet.create({
  caja: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
});
