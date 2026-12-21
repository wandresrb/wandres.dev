type Doc = { items: string[] }

// Correcto: el comando se construye capturando lo que va a destruir
function borrarItem(indice: number, borrado: string): Comando<Doc> {
  return {
    nombre: "borrar-item",
    aplicar: (d) => ({ ...d, items: d.items.filter((_, i) => i !== indice) }),
    revertir: (d) => ({
      ...d,
      items: [...d.items.slice(0, indice), borrado, ...d.items.slice(indice)],
    }),
  }
}

// Incorrecto y silencioso: sin el valor borrado, la inversa inventa un hueco
//   revertir: (d) => ({ ...d, items: [...d.items.slice(0, indice), "", ...] })
