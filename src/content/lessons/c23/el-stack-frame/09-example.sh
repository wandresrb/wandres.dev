ulimit -s                                   # KiB de pila: 8192 = 8 MiB
gcc -std=c23 -O2 -fstack-usage prog.c       # genera .su con el tamano de cada marco
