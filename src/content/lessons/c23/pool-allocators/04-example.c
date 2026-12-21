void pool_init(Pool *p, void *mem, size_t n, size_t tam_ranura) {
    p->bloque = mem;  p->tam_ranura = tam_ranura;  p->libres = nullptr;
    for (size_t i = n; i-- > 0; ) {                 // hacia atras: direcciones ascendentes
        Ranura *r = (Ranura *)((unsigned char *)mem + i * tam_ranura);
        r->siguiente = p->libres;
        p->libres = r;
    }
}
