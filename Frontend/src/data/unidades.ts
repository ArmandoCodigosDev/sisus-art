// RESPALDO de los objetivos de cada unidad (los sellos de la libreta de Aprende).
// El contenido real viene de la API (services/contenido.ts); si cambias algo aquí, cámbialo también en el backend.
// Mínimo 1 y máximo 2 por unidad. TODO: revisar/cambiar los textos (son borradores).
export type Objetivo = { titulo: string; detalle: string };

// OBJETIVOS[curso][unidad]  (curso: 1 Acuarela, 2 Óleo · unidad: 1, 2, 3)
export const OBJETIVOS: Record<number, Record<number, Objetivo[]>> = {
  1: {
    1: [
      { titulo: 'Introducción:', detalle: 'Tipos de acuarela, papel y técnicas.' },
      { titulo: 'Agua y color:', detalle: '¿Cómo actúa la acuarela?' },
    ],
    2: [
      { titulo: 'Técnicas:', detalle: 'Lavados y degradados.' },
      { titulo: 'Práctica:', detalle: 'Tus primeros ejercicios.' },
    ],
    3: [{ titulo: 'Proyecto:', detalle: 'Une todo lo aprendido.' }],
  },
  2: {
    1: [
      { titulo: 'Introducción:', detalle: 'Materiales básicos.' },
      { titulo: 'Práctica:', detalle: 'Mezclas de color.' },
    ],
    2: [
      { titulo: 'Técnicas:', detalle: 'Capas, color y textura.' },
      { titulo: 'Práctica:', detalle: 'Pinta con calma.' },
    ],
    3: [{ titulo: 'Proyecto:', detalle: 'Tu primera pintura al óleo.' }],
  },
};

export const objetivosDe = (curso: number, unidad: number): Objetivo[] => (OBJETIVOS[curso]?.[unidad] ?? []).slice(0, 2);
