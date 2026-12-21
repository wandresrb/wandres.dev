import { ModuleRunner, ESModulesEvaluator } from 'vite/module-runner'

const runner = new ModuleRunner(
  {
    transport,               // el canal hacia el DevEnvironment que transforma
  },
  new ESModulesEvaluator(),  // como se evalua el codigo EN ESTE runtime
)

// el runner pide, el entorno transforma, el evaluator ejecuta aqui mismo
const mod = await runner.import('/src/entry-server.ts')
mod.render()
