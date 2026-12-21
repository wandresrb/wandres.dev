// Cada entorno trae su propio grafo y su propio transform
const ssr = server.environments.ssr
ssr.moduleGraph                            // EnvironmentModuleGraph, solo suyo
await ssr.transformRequest('/src/app.ts')  // con las condiciones y plugins de ssr
ssr.hot                                     // su canal de HMR, independiente
