// Saca el ID de 11 caracteres de lo que se pegue: el ID solo, un enlace
// (watch?v=, youtu.be/, /embed/, /shorts/) o incluso el <iframe> completo de YouTube.
export function extraerIdYouTube(entrada: string): string | null {
  const texto = entrada.trim();
  if (/^[\w-]{11}$/.test(texto)) return texto;
  const m = texto.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^"'\s]*&)?v=))([\w-]{11})/);
  return m ? m[1] : null;
}
