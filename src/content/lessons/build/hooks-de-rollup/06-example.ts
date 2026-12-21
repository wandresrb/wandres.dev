transform(code, id) {
  if (!id.endsWith('.svg')) return null
  const contenido = optimizarSvg(code)
  return {
    code: `export default ${JSON.stringify(contenido)}`,
    map: null,
  }
}
