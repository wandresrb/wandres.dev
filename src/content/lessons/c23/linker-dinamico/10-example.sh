gcc -std=c23 -shared -fPIC -o trazamalloc.so trazamalloc.c -ldl
LD_PRELOAD=./trazamalloc.so ./prog
