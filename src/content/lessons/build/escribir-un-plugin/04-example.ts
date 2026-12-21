transform(code, id) {
  if (!RE_YAML.test(id)) return null
  try {
    const datos = parse(code)
    return {
      code: `export default ${JSON.stringify(datos)}`,
      map: { mappings: '' },
    }
  } catch (e) {
    this.error(`YAML invalido en ${id}: ${(e as Error).message}`)
  }
}
