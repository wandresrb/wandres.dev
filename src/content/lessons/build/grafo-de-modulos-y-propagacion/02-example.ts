// forma simplificada de un nodo del grafo por entorno
interface EnvironmentModuleNode {
  url: string
  importers: Set<EnvironmentModuleNode>          // quien me importa
  importedModules: Set<EnvironmentModuleNode>    // a quien importo
  isSelfAccepting: boolean                        // llame a accept sin deps
  acceptedHmrDeps: Set<EnvironmentModuleNode>    // deps aceptadas a mano
  acceptedHmrExports: Set<string> | null          // exports aceptados
}
