gcc -std=c23 -S -fverbose-asm prog.c -o prog.s
gcc -std=c23 -S -masm=intel prog.c -o prog-intel.s   # sintaxis Intel
