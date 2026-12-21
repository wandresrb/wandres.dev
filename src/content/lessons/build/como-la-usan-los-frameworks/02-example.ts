// Esbozo de un adaptador: aporta un entorno via config, no un runner propio
function adaptadorEdge(): Plugin {
  return {
    name: 'adaptador-edge',
    config() {
      return {
        environments: {
          edge: {
            consumer: 'server',
            resolve: { conditions: ['worker', 'browser', 'import'] },
            dev: {
              // instancia el runtime real y coloca dentro un ModuleRunner
              createEnvironment(name, config) {
                return crearDevEnvironmentEnElRuntime(name, config)
              },
            },
          },
        },
      }
    },
  }
}
