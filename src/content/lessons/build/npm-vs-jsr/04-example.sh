# anade un paquete de JSR desde distintos gestores
npx jsr add @std/encoding      # npm
pnpm dlx jsr add @std/encoding # pnpm
bunx jsr add @std/encoding     # bun
deno add jsr:@std/encoding     # deno, de forma nativa

# publicar a JSR desde el directorio del paquete
npx jsr publish
