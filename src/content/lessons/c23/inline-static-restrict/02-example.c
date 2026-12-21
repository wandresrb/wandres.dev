// utiles.h
inline int maximo(int a, int b) { return a > b ? a : b; }

// utiles.c
#include "utiles.h"
extern inline int maximo(int a, int b);   // emite AQUI la definicion externa
