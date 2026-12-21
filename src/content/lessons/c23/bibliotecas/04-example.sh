gcc -std=c23 -fPIC -c mates.c -o mates.o
gcc -shared mates.o -o libmates.so     # crea la biblioteca dinámica

gcc main.c -L. -lmates -o prog          # enlaza (solo referencia)
LD_LIBRARY_PATH=. ./prog                # el loader debe encontrar el .so
