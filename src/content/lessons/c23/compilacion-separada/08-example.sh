gcc -std=c23 -MMD -MP -c main.c -o main.o
cat main.d     # main.o: main.c parser.h util.h
