MAKEFLAGS += -r
.SUFFIXES:

CC      := gcc
CFLAGS  := -std=c23 -Wall -Wextra -Wpedantic -Og -g3
LDLIBS  := -lm
BIN     := build/prog

SRC := $(shell find src -name '*.c')
OBJ := $(patsubst src/%.c,build/%.o,$(SRC))

.PHONY: all clean
all: $(BIN)

$(BIN): $(OBJ)
	@mkdir -p $(@D)
	$(CC) $(CFLAGS) $^ -o $@ $(LDLIBS)

build/%.o: src/%.c
	@mkdir -p $(@D)
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	$(RM) -r build
