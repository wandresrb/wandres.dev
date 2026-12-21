musl-gcc -static -std=c23 servicio.c -o servicio
ldd servicio          # not a dynamic executable
file servicio         # statically linked
