gcc -std=c23 -O2 -flto -c main.c   -o main.o
gcc -std=c23 -O2 -flto -c parser.c -o parser.o
gcc -O2 -flto main.o parser.o -o prog
