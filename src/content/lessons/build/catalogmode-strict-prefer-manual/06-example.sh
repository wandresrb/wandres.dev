# con catalogMode prefer, react ya esta en el catalogo
pnpm add react
# resultado en package.json: "react": "catalog:"  (usa el catalogo)

pnpm add chalk
# chalk no esta en el catalogo -> fallback a directa: "chalk": "^5.3.0"
