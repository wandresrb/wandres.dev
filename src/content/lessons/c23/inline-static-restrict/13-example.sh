gcc -std=c23 -O2 -fopt-info-vec prog.c     # que bucles logro vectorizar
clang -std=c23 -O2 -Rpass=loop-vectorize prog.c
gcc -std=c23 -O2 -fsanitize=undefined prog.c   # caza el nulo del array [static N]
