# construir con informacion de tipos para poder compararla
gcc -std=c23 -g -O2 -fPIC -shared -Wl,-soname,libred.so.1 red.c -o libred.so.1.0.0

# comparar dos versiones y obtener el veredicto
abidiff libred.so.1.0.0 libred.so.1.1.0

# inspeccionar el contrato real de un binario
readelf -d libred.so.1.1.0 | grep SONAME
nm -D --defined-only libred.so.1.1.0 | grep ' T '
