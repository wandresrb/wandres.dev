#define POOL_TAM_RANURA(T) \
    (sizeof(T) < sizeof(void *) ? sizeof(void *) : sizeof(T))

static_assert(alignof(Nodo) <= alignof(max_align_t));
static_assert(POOL_TAM_RANURA(Nodo) % alignof(Nodo) == 0);
