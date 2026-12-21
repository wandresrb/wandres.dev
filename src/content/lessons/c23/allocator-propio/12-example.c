#include <sys/mman.h>

#define UMBRAL_MMAP  (128u * 1024u)
#define CRECIMIENTO  (1u * 1024u * 1024u)

static void *pedir_al_sistema(size_t bytes) {
    bytes = alinear_arriba(bytes, 4096);
    void *p = mmap(nullptr, bytes, PROT_READ | PROT_WRITE,
                   MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    return p == MAP_FAILED ? nullptr : p;
}
