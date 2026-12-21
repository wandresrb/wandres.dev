gcc -std=c23 -c modulo.c -o modulo.o
size modulo.o          # tamaños de text, data y bss
readelf -S modulo.o    # tabla de secciones completa
