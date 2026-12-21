# asm limpio, sin metadatos de desenrollado
gcc -std=c23 -S -O2 -fno-asynchronous-unwind-tables suma.c -o limpio.s

# asm intercalado con el fuente original
gcc -std=c23 -g -O2 -c suma.c -o suma.o && objdump -S suma.o
