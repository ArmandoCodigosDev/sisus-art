import { axiosClient } from './axiosClient';

// ASP.NET devuelve el JSON en camelCase.
export interface Curso {
  id: number;
  titulo: string;
  descripcion: string;
  portadaUrl: string | null;
}

export async function obtenerCursos(): Promise<Curso[]> {
  const { data } = await axiosClient.get<Curso[]>('/cursos');
  return data;
}
