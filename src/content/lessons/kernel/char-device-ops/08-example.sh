cat /dev/midispositivo          # dispara tu mi_read → "hola desde el kernel"
echo "nuevo texto" > /dev/midispositivo   # dispara tu mi_write
cat /dev/midispositivo          # ahora lee "nuevo texto"
