// RESPALDO: estas lecciones se usan solo mientras carga la API o si no hay conexión.
// El contenido real está en el backend (Data/DatabaseInitializer.cs); si cambias algo aquí,
// cámbialo también allá. Las pantallas leen las lecciones con services/contenido.ts.
// youtubeId: id del video de YouTube (lo que va después de v= en el enlace).
// videoUrl: enlace directo a un archivo (.mp4 / .m3u8); se usa si no hay youtubeId.
// Sin ninguno de los dos se muestra el aviso "llegará pronto".
export type Leccion = {
  id: number;
  curso: number; // 1 Acuarela, 2 Óleo, 3 Dibujo, 4 Acrílico
  unidad: number;
  titulo: string;
  detalle: string;
  descripcion: string;
  youtubeId: string | null;
  videosExtra?: string[]; // más videos de la misma lección (se muestran uno debajo del otro)
  videoUrl: string | null;
};

// Curso de Acuarela: 3 unidades. Videos de otros artistas en YouTube.
// Solo el ID: https://www.youtube.com/embed/on3OEbFL_ww  →  'on3OEbFL_ww'
const VIDEO_DE_PRUEBA = 'on3OEbFL_ww';

export const LECCIONES: Leccion[] = [
  {
    id: 1,
    curso: 1,
    unidad: 1,
    titulo: 'Introducción:',
    detalle: 'Tipos de acuarela, papel y técnicas.',
    descripcion: 'Conoce las acuarelas en pastilla y en tubo, el tipo de papel que conviene usar y las primeras técnicas para empezar con calma.',
    youtubeId: 'on3OEbFL_ww',
    videoUrl: null,
  },
  {
    id: 2,
    curso: 1,
    unidad: 1,
    titulo: 'Agua y color:',
    detalle: '¿Cómo actúa la acuarela?',
    descripcion: 'Aprende cómo se mezcla el agua con el pigmento, cuánto agua usar y cómo lograr degradados suaves.',
    youtubeId: 'sqe59Lx_pjQ',
    videoUrl: null,
  },
  {
    id: 3,
    curso: 1,
    unidad: 2,
    titulo: 'Lección 1:',
    detalle: 'Video de acuarela.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'BmwnLp-ajQ8',
    videoUrl: null,
  },
  {
    id: 4,
    curso: 1,
    unidad: 2,
    titulo: 'Lección 2:',
    detalle: 'Video de acuarela.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'n8kdesBCNVA',
    videoUrl: null,
  },
  {
    id: 5,
    curso: 1,
    unidad: 2,
    titulo: 'Lección 3:',
    detalle: 'Video de acuarela.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'iy86B95hnlg',
    videoUrl: null,
  },
  {
    id: 6,
    curso: 1,
    unidad: 3,
    titulo: 'Lección 1:',
    detalle: 'Video de acuarela.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'p1jV-1YiN1A',
    videoUrl: null,
  },
  {
    id: 7,
    curso: 1,
    unidad: 3,
    titulo: 'Lección 2:',
    detalle: 'Video de acuarela.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'RPUuMmP-JOA',
    videoUrl: null,
  },
  {
    id: 8,
    curso: 2,
    unidad: 1,
    titulo: 'Introducción:',
    detalle: 'Materiales e ideas.',
    descripcion: 'Conoce los materiales y las primeras ideas para empezar a pintar al óleo.',
    youtubeId: 'P6JIuVOa0Fk',
    videoUrl: null,
  },
  {
    id: 9,
    curso: 2,
    unidad: 1,
    titulo: 'Lección 2:',
    detalle: 'Video de óleo.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: '_UdPqx0_lVg',
    videoUrl: null,
  },
  {
    id: 10,
    curso: 2,
    unidad: 1,
    titulo: 'Lección 3:',
    detalle: 'Dos videos de óleo.',
    descripcion: 'Mira los videos con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: '9J68ueFcBp0',
    videosExtra: ['XFqnnM9pbcw'],
    videoUrl: null,
  },
  {
    id: 11,
    curso: 2,
    unidad: 2,
    titulo: 'Lección 1:',
    detalle: 'Video de óleo.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: '7je2xgQvUCI',
    videoUrl: null,
  },
  {
    id: 12,
    curso: 2,
    unidad: 2,
    titulo: 'Lección 2:',
    detalle: 'Video de óleo.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'wBswHyYZS3s',
    videoUrl: null,
  },
  {
    id: 13,
    curso: 2,
    unidad: 3,
    titulo: 'Lección 1:',
    detalle: 'Video de óleo.',
    descripcion: 'Mira el video con calma y practica junto con el artista. TODO: poner el título y la descripción de esta lección.',
    youtubeId: 'zRodSHeEoiM',
    videoUrl: null,
  },
];

// Lecciones de una unidad de un curso, en orden.
export const leccionesDe = (curso: number, unidad: number) => LECCIONES.filter((l) => l.curso === curso && l.unidad === unidad);
