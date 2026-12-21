#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(void) {
    printf("break inicial     %p\n", sbrk(0));
    void *pequeno = malloc(64);
    printf("tras 64 bytes     %p\n", sbrk(0));   // el break ha subido
    void *grande = malloc(4u << 20);             // 4 MiB
    printf("tras 4 MiB        %p\n", sbrk(0));   // el break NO se mueve
    free(pequeno);
    free(grande);                                // este vuelve al sistema ya
}
