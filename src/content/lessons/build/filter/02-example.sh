pnpm --filter @acme/web run build       # solo un paquete
pnpm --filter "@acme/*" run test         # todos los del scope acme
pnpm --filter "!@acme/legacy" run lint   # todos menos uno (negacion)
