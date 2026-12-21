CC      := gcc                          # inmediata: se evalua aqui, una vez
CFLAGS  := -std=c23 -Wall -Wextra -O2 -g
LDFLAGS  = -L$(PREFIX)/lib              # diferida: se evalua en cada uso
PREFIX  ?= /usr/local                   # solo si aun no tiene valor
CFLAGS  += -Wconversion -Wshadow        # anade al final
VERSION != git describe --tags          # asigna la salida de un comando
