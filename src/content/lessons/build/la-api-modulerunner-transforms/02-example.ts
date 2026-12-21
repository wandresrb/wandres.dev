const server = await createServer()
const env = server.environments.ssr        // un DevEnvironment
const result = await env.transformRequest('/src/entry-server.ts')
// result.code es codigo listo para evaluar, PERO nadie lo ha ejecutado aun
