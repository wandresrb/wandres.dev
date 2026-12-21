#include <stdio.h>
#include <unistd.h>

int main(void) {
    setvbuf(stdout, NULL, _IONBF, 0);   // antes de cualquier E/S sobre el flujo
    printf("visible al instante\n");
    if (fork() == 0) _exit(0);          // sin buffer no hay salida duplicada
}
