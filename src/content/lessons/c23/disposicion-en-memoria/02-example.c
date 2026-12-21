#include <stddef.h>
#include <stdio.h>

struct Registro {
    char   etiqueta;   // alignof 1
    int    contador;   // alignof 4
    double peso;       // alignof 8
};

int main(void) {
    printf("%zu %zu\n", sizeof(struct Registro), alignof(struct Registro));
    // 16 8   en x86-64 System V y en AArch64 AAPCS64
    printf("%zu %zu %zu\n",
           offsetof(struct Registro, etiqueta),
           offsetof(struct Registro, contador),
           offsetof(struct Registro, peso));
    // 0 4 8
}
