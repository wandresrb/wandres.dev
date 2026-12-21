#include <stdlib.h>
#include <string.h>

char *copia(const char *origen)
{
    char *destino = malloc(strlen(origen) + 1);
    if (destino == nullptr)      // la comprobacion que casi nadie escribe
        return nullptr;

    strcpy(destino, origen);
    return destino;
}
