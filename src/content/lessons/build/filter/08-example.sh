pnpm --filter "[origin/main]" run test    # paquetes tocados vs main
pnpm --filter "[HEAD~1]" run build        # tocados en el ultimo commit
