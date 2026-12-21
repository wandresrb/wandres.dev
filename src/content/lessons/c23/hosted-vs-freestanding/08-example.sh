gcc -std=c23 -ffreestanding -nostdlib -O2 -c modulo.c -o modulo.o
nm -u modulo.o        # simbolos indefinidos: aqui aparece la verdad
