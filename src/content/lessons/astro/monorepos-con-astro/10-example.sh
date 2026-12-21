pnpm --filter web dev          # arranca solo la app web
pnpm --filter web add @repo/ui # enlaza el paquete interno en web
turbo run build                # construye todo el grafo en orden, con cache
