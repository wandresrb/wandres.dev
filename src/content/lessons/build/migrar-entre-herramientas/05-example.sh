# ambos orquestadores instalados, leyendo el mismo workspace
pnpm add -Dw turbo nx
# el viejo manda en el merge; el nuevo corre en sombra
turbo run build
nx run-many -t build
