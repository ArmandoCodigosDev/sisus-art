// Lecciones de ejemplo. TODO: reemplazar por GET /api/cursos/{id} (secciones + lecciones).
// youtubeId: id del video de YouTube (lo que va después de v= en el enlace).
// videoUrl: enlace directo a un archivo (.mp4 / .m3u8); se usa si no hay youtubeId.
// Sin ninguno de los dos se muestra el aviso "llegará pronto".
export type Leccion = {
  id: number;
  unidad: number;
  titulo: string;
  detalle: string;
  descripcion: string;
  youtubeId: string | null;
  videoUrl: string | null;
};

// VIDEOS DE PRUEBA (clase de acuarela para principiantes). TODO: poner los videos reales.
// Solo el ID: https://www.youtube.com/embed/on3OEbFL_ww  →  'on3OEbFL_ww'
const VIDEO_DE_PRUEBA = 'on3OEbFL_ww';

export const LECCIONES: Leccion[] = [
  {
    id: 1,
    unidad: 1,
    titulo: 'Introducción:',
    detalle: 'Tipos de acuarela, papel y técnicas.',
    descripcion:
      'Conoce las acuarelas en pastilla y en tubo, el tipo de papel que conviene usar y las primeras técnicas para empezar con calma.',
    youtubeId: VIDEO_DE_PRUEBA,
    videoUrl: null,
  },
  {
    id: 2,
    unidad: 1,
    titulo: 'Agua y color:',
    detalle: '¿Cómo actúa la acuarela?',
    descripcion:
      'Aprende cómo se mezcla el agua con el pigmento, cuánto agua usar y cómo lograr degradados suaves.',
    youtubeId: VIDEO_DE_PRUEBA,
    videoUrl: null,
  },
];
