// Mal: la transicion inventa datos, el replay produce otro estado
function reductorMalo(s: Estado, a: Accion): Estado {
  if (a.type === "crear") {
    return { ...s, items: [...s.items, { id: crypto.randomUUID(), creado: Date.now() }] }
  }
  return s
}

// Bien: la accion transporta lo indeterminado, la transicion es un calculo puro
const crear = () => ({ type: "crear", payload: { id: crypto.randomUUID(), creado: Date.now() } })
