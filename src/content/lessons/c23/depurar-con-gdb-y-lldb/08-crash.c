#include <stdio.h>
#include <stdlib.h>

struct nodo {
    char         nombre[16];
    struct nodo *sig;
};

static struct nodo *crear(const char *n) {
    struct nodo *p = malloc(sizeof *p);
    if (!p) return nullptr;
    snprintf(p->nombre, sizeof p->nombre, "%s", n);
    p->sig = nullptr;
    return p;
}

int main(void) {
    struct nodo *raiz = crear("raiz");
    raiz->sig = crear("hijo");
    free(raiz->sig);                      /* liberado aqui */
    printf("%s\n", raiz->sig->nombre);    /* usado despues */
    return 0;
}
