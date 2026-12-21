// Antes: la guarda que impide cobrar dos veces
guard !state.procesando else { return .none }
state.procesando = true

// Mutación deliberada: si la suite sigue verde, esa guarda no está protegida
// guard !state.procesando else { return .none }
state.procesando = true
