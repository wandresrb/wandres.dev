# que versiones de una dependencia resuelve el grafo
pnpm why react

# lista de rangos que no casan entre paquetes (herramienta externa)
pnpm dlx syncpack list-mismatches

# duplicados que se podrian colapsar en el arbol de instalacion
pnpm dedupe --check
