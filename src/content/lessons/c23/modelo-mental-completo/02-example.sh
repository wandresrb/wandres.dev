gcc -E prog.c -o prog.i         # fases 1 a 4: mira cuanto ha crecido
gcc -S -O2 prog.c -o prog.s     # fases 5 a 7: el ensamblador que produce
clang -S -emit-llvm -O2 prog.c  # la representacion intermedia, legible
gcc -c prog.c -o prog.o         # objeto reubicable
nm -C prog.o                    # simbolos definidos y pendientes
readelf -S prog.o               # secciones: text, data, bss, rela
readelf -l prog                 # segmentos PT_LOAD y el interprete dinamico
ldd prog                        # bibliotecas que el cargador resolvera
LD_DEBUG=bindings ./prog        # cada simbolo resuelto en tiempo de carga
