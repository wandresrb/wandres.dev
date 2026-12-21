loader: file('src/data/tabla.csv', {
  parser: (texto) => parseCsvAObjetos(texto),
})
