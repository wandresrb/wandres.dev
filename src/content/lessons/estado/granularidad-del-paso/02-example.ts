type Tipo = "insertar" | "eliminar" | "mover" | "estilo"
type Abierta = { tipo: Tipo; zona: string; ultimoMs: number }

const VENTANA_MS = 600

function debeFusionar(a: Abierta | null, tipo: Tipo, zona: string, ahora: number): boolean {
  if (!a) return false
  if (a.tipo !== tipo) return false                 // heuristica 2
  if (a.zona !== zona) return false                 // heuristica 4
  return ahora - a.ultimoMs <= VENTANA_MS           // heuristica 1
}

function cierraPorTexto(caracter: string): boolean {
  return /[\s.,;:!?]/.test(caracter)                // heuristica 3
}
