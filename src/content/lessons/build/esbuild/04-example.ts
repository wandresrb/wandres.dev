// Entrada: un modulo con tipos y JSX
export const Saludo = ({ nombre }: { nombre: string }) =>
  jsx("h1", { children: ["Hola ", nombre] });
