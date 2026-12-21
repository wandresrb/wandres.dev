# el pipeline ingenuo: castiga cada PR con el coste del repo entero
pnpm -r run lint && pnpm -r run typecheck && pnpm -r run test && pnpm -r run build
