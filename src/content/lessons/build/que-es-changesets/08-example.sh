# Previsualiza el lote sin aplicarlo: que versiones saldrian hoy
pnpm changeset status --verbose

# En un PR, falla si la rama no aporta ningun changeset
pnpm changeset status --since=origin/main
