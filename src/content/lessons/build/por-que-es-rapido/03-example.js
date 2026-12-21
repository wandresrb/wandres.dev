// Salida: tipos borrados y JSX convertido, listo para el motor
export function Boton({ texto }) {
  return jsx("button", { children: texto });
}
