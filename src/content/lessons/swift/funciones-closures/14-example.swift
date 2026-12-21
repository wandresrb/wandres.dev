// estas dos llamadas son equivalentes
numeros.sorted(by: { a, b in a < b })
numeros.sorted { a, b in a < b }      // trailing closure, más limpio
