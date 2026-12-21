// De preguntar por un flag a preguntar por una instancia con nombre
const server = await createServer()
server.environments.client   // DevEnvironment del navegador
server.environments.ssr      // DevEnvironment de Node
server.environments.workerd  // DevEnvironment del edge, si lo declaraste
