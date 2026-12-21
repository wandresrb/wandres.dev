# Del almacen a un paquete y de vuelta a objetos sueltos
git rev-list --objects main | git pack-objects --stdout > /tmp/prueba.pack
cd /tmp && mkdir suelto && cd suelto && git init -q
git unpack-objects < /tmp/prueba.pack
git count-objects -v
