# El artefacto ya existe en dist; el deploy solo lo distribuye al edge
pnpm turbo build --filter=web
pnpm --filter=web deploy   # sube dist al CDN y publica la nueva version
