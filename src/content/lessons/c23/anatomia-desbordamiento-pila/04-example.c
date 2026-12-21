// gcc -std=c23 -O0 -fno-stack-protector -z execstack vuln.c
#include <stdio.h>
#include <string.h>

void saludar(void) {
    char nombre[16];
    gets(nombre);                  // sin limite alguno: el pecado original
    printf("Hola, %s\n", nombre);
}                                  // aqui ret salta a lo que haya en la pila
