gcc -std=c23 -c mates.c -o mates.o
ar rcs libmates.a mates.o          # crea la biblioteca estática

# usarla: -L dice dónde buscar, -l nombra la lib (sin 'lib' ni '.a')
gcc main.c -L. -lmates -o prog
