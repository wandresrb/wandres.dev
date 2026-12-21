ld --verbose | less                   # el script por defecto completo
gcc -Wl,--verbose prog.c 2>&1 | less  # el mismo, tal como lo invoca el compilador
ld -T enlace.ld obj.o -o imagen.elf   # sustituirlo por el tuyo
gcc -T enlace.ld ...                  # o pasarlo a traves del compilador
