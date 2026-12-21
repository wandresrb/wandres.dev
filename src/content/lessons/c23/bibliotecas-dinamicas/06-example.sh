gcc main.c -L. -lutil -Wl,-z,relro -Wl,-z,now -o prog
LD_BIND_NOW=1 ./prog          # el equivalente por entorno, sin recompilar
checksec --file=prog          # informa de RELRO parcial o completo
