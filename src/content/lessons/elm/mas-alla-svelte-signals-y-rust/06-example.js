// Lo que el programador escribe en un componente compilado
let cuenta = 0
function incrementar() {
  cuenta += 1
}

// Lo que el compilador emite: una invalidacion puntual,
// sin arbol virtual y sin comparacion en tiempo de ejecucion
function incrementar() {
  $$invalidate(0, (cuenta += 1))
}
