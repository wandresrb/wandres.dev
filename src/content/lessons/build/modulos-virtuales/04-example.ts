export function pluginBuildInfo(): Plugin {
  const idPublico = 'virtual:build-info'
  const idResuelto = '\0' + idPublico

  return {
    name: 'build-info',
    resolveId(source) {
      if (source === idPublico) return idResuelto
      return null
    },
    load(id) {
      if (id === idResuelto) {
        const datos = {
          commit: obtenerCommit(),
          fecha: new Date().toISOString(),
        }
        return `export default ${JSON.stringify(datos)}`
      }
      return null
    },
  }
}
