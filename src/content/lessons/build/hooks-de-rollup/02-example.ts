resolveId(source, importer, options) {
  if (source === 'virtual:datos') {
    return '\0virtual:datos'
  }
  if (source.startsWith('#interno/')) {
    return { id: reescribir(source, importer), moduleSideEffects: false }
  }
  return null
}
