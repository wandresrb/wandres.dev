gcc -c mates.c -o mates.o     # compila una unidad
gcc -c main.c  -o main.o      # otra, independiente
gcc mates.o main.o -o programa # el linker las une
