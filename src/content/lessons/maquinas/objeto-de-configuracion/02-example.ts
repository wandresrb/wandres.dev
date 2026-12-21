// Atajo de cadena
inactivo: {
  on: { ALTERNAR: 'activo' },
}

// Forma de objeto: exactamente lo mismo
inactivo: {
  on: { ALTERNAR: { target: 'activo' } },
}
