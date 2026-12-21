# crea una migracion versionada y aplícala
wrangler d1 migrations create mi-app crear_usuarios
wrangler d1 migrations apply mi-app --remote
