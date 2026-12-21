# define el desbordamiento con signo como envolvente en complemento a dos
gcc -fwrapv prog.c

# como fwrapv pero solo desactiva las optimizaciones que lo asumen
gcc -fno-strict-overflow prog.c

# retira la regla de aliasing estricto: cualquier puntero puede alias de otro
gcc -fno-strict-aliasing prog.c

# no elimina comprobaciones de nulidad por dereferencias previas
gcc -fno-delete-null-pointer-checks prog.c

# los bucles sin efectos observables ya no se asumen terminantes
gcc -fno-finite-loops prog.c

# char sin signo en todas las plataformas, y aritmetica de punteros acotada
gcc -funsigned-char -fno-wrapv-pointer prog.c
