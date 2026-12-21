pnpm -r --parallel run dev              # todos los dev servers a la vez
pnpm -r --workspace-concurrency=8 build # hasta 8 builds simultaneos
pnpm -r --aggregate-output run test     # agrupa la salida por paquete
