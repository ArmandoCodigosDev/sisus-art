// Lecciones de ejemplo. TODO: reemplazar por GET /api/cursos/{id} (secciones + lecciones).
// videoUrl: enlace directo a un video (.mp4 / .m3u8). null = todavía no hay video.
export type Leccion = {
  id: number;
  unidad: number;
  titulo: string;
  detalle: string;
  descripcion: string;
  videoUrl: string | null;
};

export const LECCIONES: Leccion[] = [
  {
    id: 1,
    unidad: 1,
    titulo: 'Introducción:',
    detalle: 'Tipos de acuarela, papel y técnicas.',
    descripcion:
      'Conoce las acuarelas en pastilla y en tubo, el tipo de papel que conviene usar y las primeras técnicas para empezar con calma.',
    videoUrl: null,
  },
  {
    id: 2,
    unidad: 1,
    titulo: 'Agua y color:',
    detalle: '¿Cómo actúa la acuarela?',
    descripcion:
      'Aprende cómo se mezcla el agua con el pigmento, cuánto agua usar y cómo lograr degradados suaves.',
    videoUrl: null,
  },
];
