// Delta al estilo Quill: conservar avanza el cursor y puede dar formato
type Delta = Array<
  | { retain: number; attributes?: Record<string, unknown> }
  | { insert: string; attributes?: Record<string, unknown> }
  | { delete: number }
>

// Poner negrita a los 5 primeros caracteres y escribir despues
const d: Delta = [
  { retain: 5, attributes: { bold: true } },
  { insert: ' nuevo' },
]
