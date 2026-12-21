# instala TODO el workspace: se necesita el grafo completo
pnpm install --frozen-lockfile
# testea solo lo cambiado respecto a main y sus dependientes
pnpm --filter "...[origin/main]" run test --if-present
# construye lo mismo, con salida agrupada por paquete
pnpm --filter "...[origin/main]" run build --aggregate-output
