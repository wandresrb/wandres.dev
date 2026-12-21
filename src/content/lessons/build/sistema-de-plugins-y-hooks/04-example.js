// first-wins: el primer resultado no nulo cierra la pregunta
resolveId(source) {
  return source === 'virtual:datos' ? '\0virtual:datos' : null;
}

// secuencial: corren todos y la salida de uno alimenta al siguiente
transform(code, id) {
  return id.endsWith('.especial') ? { code: reescribir(code), map: null } : null;
}
