# empaqueta y despliega, enrutando el 100 por ciento del trafico
wrangler deploy

# ver que subiria, sin subir nada, y volcar el bundle a disco
wrangler deploy --dry-run --outdir dist
