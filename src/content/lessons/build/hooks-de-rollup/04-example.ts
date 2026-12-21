load(id) {
  if (id === '\0virtual:datos') {
    return `export default ${JSON.stringify(datos)}`
  }
  return null
}
