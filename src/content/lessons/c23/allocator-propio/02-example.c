#include <stddef.h>
#include <stdint.h>

#define ALINEACION   16u
#define EN_USO       0x1u        // este bloque esta asignado
#define ANTERIOR_USO 0x2u        // el bloque fisicamente anterior lo esta

#define TAM(c)       ((c) & ~(size_t)(ALINEACION - 1))

typedef struct BloqueLibre BloqueLibre;
struct BloqueLibre {
    size_t       cabecera;       // tamano total | banderas
    BloqueLibre *sig, *ant;      // enlaces dentro de su bin
    // ... carga util ...
    // size_t pie;               // replica del tamano, SOLO si esta libre
};

#define MIN_BLOQUE   (sizeof(BloqueLibre) + sizeof(size_t))
