let configResuelta
export function miPlugin(): Plugin {
  return {
    name: 'mi-plugin',
    config(config, env) {
      return { define: { __MODO__: JSON.stringify(env.mode) } }
    },
    configResolved(resolved) {
      configResuelta = resolved
    },
    transform(code, id) {
      if (configResuelta.command === 'build') {
        // camino solo de producción
      }
      return null
    },
  }
}
