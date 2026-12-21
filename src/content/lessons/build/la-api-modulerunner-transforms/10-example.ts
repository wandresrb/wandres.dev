function miPlugin(): Plugin {
  return {
    name: 'mi-plugin',
    // se aplica solo a los entornos que quieras
    applyToEnvironment(env) {
      return env.name === 'workerd'
    },
    transform(code, id) {
      // this.environment dice DONDE se esta transformando
      if (this.environment.name === 'ssr') {
        return inyectarSoloEnServidor(code)
      }
      return null
    },
    // HMR por entorno: sustituye al viejo handleHotUpdate global
    hotUpdate(ctx) {
      // ctx.environment identifica el entorno; ctx.modules son SUS modulos
      if (ctx.environment.name === 'client') {
        // invalidar solo el grafo del cliente
      }
    },
  }
}
