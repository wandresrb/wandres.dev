# base local: un SQLite en .wrangler/state, para desarrollar
npx wrangler d1 migrations apply mi-base --local

# base real, la que usan tus Workers desplegados
npx wrangler d1 migrations apply mi-base --remote
