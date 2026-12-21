import { createServer, isRunnableDevEnvironment } from 'vite'

const server = await createServer()
const env = server.environments.ssr
if (isRunnableDevEnvironment(env)) {
  const mod = await env.runner.import('/src/entry-server.ts')
  mod.render()   // ejecutado en este mismo proceso Node
}
