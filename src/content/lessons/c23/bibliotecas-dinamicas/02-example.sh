gcc -std=c23 -fPIC -c cadena.c vector.c
gcc -shared cadena.o vector.o -o libutil.so

gcc main.c -L. -lutil -o prog           # solo se anota la dependencia
LD_LIBRARY_PATH=. ./prog                # y el cargador debe encontrarla
