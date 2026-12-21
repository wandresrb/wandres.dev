# Reoptimiza incondicionalmente, saltandose el chequeo de huella
vite --force

# El martillo mas grande: borra la cache entera y empieza de cero
rm -rf node_modules/.vite
