// La forma esencial de un transport: enviar peticiones y recibir respuestas
interface Transport {
  // el runner pide; la implementacion decide COMO cruza la frontera
  fetchModule(id: string, importer?: string): Promise<FetchResult>
  // canal opcional para HMR y mensajes del entorno hacia el runner
  connect?(handlers: TransportHandlers): void
}
