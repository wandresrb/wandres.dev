// Rolldown y Vite 8: agrupacion declarativa por reglas
output: {
  advancedChunks: {
    groups: [{ name: 'vendor', test: 'node_modules' }],
  },
}
