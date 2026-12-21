typedef struct Ranura Ranura;
struct Ranura { Ranura *siguiente; };      // solo valido mientras esta libre

typedef struct {
    Ranura        *libres;
    unsigned char *bloque;
    size_t         tam_ranura;
} Pool;

void *pool_alloc(Pool *p) {
    Ranura *r = p->libres;
    if (r == nullptr) return nullptr;      // o pedir otro bloque al sistema
    p->libres = r->siguiente;
    return r;
}

void pool_free(Pool *p, void *obj) {
    Ranura *r = obj;
    r->siguiente = p->libres;
    p->libres = r;
}
