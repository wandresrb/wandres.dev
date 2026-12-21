prog: main.o mates.o        # objetivo: prerrequisitos
	gcc main.o mates.o -o prog   # receta (¡empieza con TAB, no espacios!)

main.o: main.c mates.h
	gcc -std=c23 -Wall -Wextra -c main.c

mates.o: mates.c mates.h
	gcc -std=c23 -Wall -Wextra -c mates.c
