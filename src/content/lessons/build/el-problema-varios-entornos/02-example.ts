// Vite 5: el mundo era binario, y estaba cableado en el objeto server
server.moduleGraph                                  // EL grafo del cliente
await server.transformRequest(url)                  // transform de cliente
await server.transformRequest(url, { ssr: true })   // transform de SSR
await server.ssrLoadModule('/src/entry-server.ts')  // evaluado SIEMPRE en Node
