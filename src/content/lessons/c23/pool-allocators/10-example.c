void pool_free_asan(Pool *p, void *obj) {
    pool_free(p, obj);
    ASAN_POISON_MEMORY_REGION((unsigned char *)obj + sizeof(Ranura),
                              p->tam_ranura - sizeof(Ranura));
}
