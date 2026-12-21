# Instalar y arrancar Changesets en el repositorio
pnpm add -Dw @changesets/cli
pnpm changeset init      # crea la carpeta .changeset con config.json y README.md

# Declarar la intencion de publicar en tu rama
pnpm changeset           # asistente interactivo: paquetes, bump y resumen
