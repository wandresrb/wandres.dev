#define _GNU_SOURCE
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>

static size_t total = 0;

void *malloc(size_t n) {
    static void *(*real)(size_t) = NULL;
    if (!real) real = dlsym(RTLD_NEXT, "malloc");
    total += n;
    fprintf(stderr, "malloc de %zu bytes, acumulado %zu\n", n, total);
    return real(n);
}
