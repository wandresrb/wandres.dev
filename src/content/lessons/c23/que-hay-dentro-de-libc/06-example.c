#include <stdio.h>

__attribute__((constructor)) static void antes(void) {
    puts("esto se imprime antes que main");
}

__attribute__((destructor)) static void despues(void) {
    puts("esto se imprime al salir por exit, no por _exit");
}

int main(void) { puts("main"); }
