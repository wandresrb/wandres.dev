gcc -std=c23 -E demo.c -o demo.i   && wc -l demo.i
gcc -std=c23 -S demo.i -o demo.s   && wc -l demo.s
gcc -std=c23 -c demo.s -o demo.o   && ls -l demo.o
gcc demo.o -o demo                 && ./demo
