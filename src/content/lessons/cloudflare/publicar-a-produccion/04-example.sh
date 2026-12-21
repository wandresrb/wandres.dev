# sube una version nueva SIN enrutarle trafico (queda al 0 por ciento)
wrangler versions upload

# reparte el trafico entre versiones de forma gradual
wrangler versions deploy

# listar el historial e inspeccionar una version
wrangler versions list
