gcc -std=c23 -O2 -Wl,-z,relro,-z,now -o prog prog.c
readelf -d ./prog | grep -E 'BIND_NOW|FLAGS'
LD_BIND_NOW=1 ./prog             # forzar resolucion anticipada sin recompilar
checksec --file=./prog           # resumen de RELRO, NX, PIE y canarios
