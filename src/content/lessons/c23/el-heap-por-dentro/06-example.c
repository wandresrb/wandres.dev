#include <malloc.h>
#include <stdio.h>

int main(void) {
    for (size_t n = 1; n <= 64; n *= 2) {
        void *p = malloc(n);
        printf("pedidos %2zu -> utilizables %2zu\n", n, malloc_usable_size(p));
        free(p);
    }
}
