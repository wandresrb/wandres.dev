// El rodeo tipico: un segundo servidor de Vite solo para el codigo de servidor
const clientServer = await createServer(clientConfig)
const ssrServer = await createServer(ssrConfig)   // otra instancia, otro proceso mental
const { render } = await ssrServer.ssrLoadModule('/src/entry-server.ts')
