// El mismo plugin, valido en cualquier framework que use la Environment API
function soloEnEdge(): Plugin {
  return {
    name: 'solo-en-edge',
    applyToEnvironment(env) {
      return env.name === 'workerd'   // no depende del framework, solo del entorno
    },
    transform(code) {
      return this.environment.name === 'workerd' ? adaptarAlEdge(code) : null
    },
  }
}
