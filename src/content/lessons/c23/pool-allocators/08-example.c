void pool_free_portable(Pool *p, void *obj) {
    memcpy(obj, &p->libres, sizeof p->libres);   // sin lvalue de tipo ajeno
    p->libres = obj;
}
