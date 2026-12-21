# solo lo afectado desde main, reutilizando cache local y remota
turbo run lint typecheck test build --filter="...[origin/main]"
