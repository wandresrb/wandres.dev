#include <stdio.h>

int dividir(int a, int b) {
    printf("voy a dividir\n");   /* efecto observable, ANTES de la division */
    return a / b;                /* UB si b es cero */
}
