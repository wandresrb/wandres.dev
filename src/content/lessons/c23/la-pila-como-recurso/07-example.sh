gcc -std=c23 -O2 -fstack-usage prog.c     # genera prog.su con bytes por funcion
gcc -std=c23 -O2 -Wframe-larger-than=4096 prog.c
gcc -std=c23 -O2 -Wstack-usage=16384 prog.c
