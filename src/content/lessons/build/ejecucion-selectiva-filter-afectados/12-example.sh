# 1. instala TODO el workspace: se necesita el grafo entero
pnpm install --frozen-lockfile
# 2. valida solo lo afectado por la rama y sus dependientes
turbo run lint test build --affected
# 3. o, con control explicito de la base
turbo run build --filter=...[origin/main]
