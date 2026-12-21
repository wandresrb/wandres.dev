# Subir un objeto que luego servira un bucket publico tras tu dominio.
wrangler r2 object put mi-bucket/logo.png --file=./logo.png \
  --content-type=image/png --cache-control="public, max-age=31536000"
