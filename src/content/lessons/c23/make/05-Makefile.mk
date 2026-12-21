CC      := gcc
CFLAGS  := -std=c23 -Wall -Wextra -Wpedantic -O2 -g
OBJ     := main.o mates.o

prog: $(OBJ)
	$(CC) $^ -o $@            # $^ = main.o mates.o, $@ = prog

%.o: %.c                     # regla patrón: cualquier .o desde su .c
	$(CC) $(CFLAGS) -c $< -o $@

.PHONY: clean
clean:
	rm -f $(OBJ) prog
