pnpm -r run build                              # respeta las olas del grafo
pnpm -r --workspace-concurrency=1 run build    # serializa, util para depurar
