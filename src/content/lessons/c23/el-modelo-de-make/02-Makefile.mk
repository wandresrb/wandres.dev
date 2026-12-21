prog: main.o parser.o
	gcc main.o parser.o -o prog

main.o: main.c parser.h
	gcc -std=c23 -Wall -Wextra -c main.c -o main.o

parser.o: parser.c parser.h
	gcc -std=c23 -Wall -Wextra -c parser.c -o parser.o
