#define _GNU_SOURCE
#include <stdio.h>

int main(void) {
    char *s = NULL;
    if (asprintf(&s, "reserva y formatea en un paso: %d", 42) < 0) return 1;
    puts(s);
    free(s);
}
