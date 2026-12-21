gcc -std=c23 -c main.c   -o main.o
gcc -std=c23 -c parser.c -o parser.o
gcc -std=c23 -c util.c   -o util.o
gcc main.o parser.o util.o -o prog
