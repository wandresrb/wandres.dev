strace -e trace=brk,mmap,munmap ./prog   # cuenta cuantas veces se pide memoria de verdad
MALLOC_ARENA_MAX=2 ./prog                # limita las arenas por hilo sin recompilar
