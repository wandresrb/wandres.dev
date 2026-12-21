#include <sanitizer/asan_interface.h>

void *arena_alloc(Arena *a, size_t n) {
    void *p = a->base + a->usado;
    a->usado += n;
    ASAN_UNPOISON_MEMORY_REGION(p, n);   /* solo esto es tuyo */
    return p;
}

void arena_reset(Arena *a) {
    ASAN_POISON_MEMORY_REGION(a->base, a->usado);
    a->usado = 0;                        /* todo vuelve a ser intocable */
}
