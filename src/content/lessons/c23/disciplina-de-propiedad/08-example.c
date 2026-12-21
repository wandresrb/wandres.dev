typedef struct { atomic_int refs; char *datos; } Recurso;

Recurso *recurso_retener(Recurso *r) {
    atomic_fetch_add_explicit(&r->refs, 1, memory_order_relaxed);
    return r;
}

void recurso_soltar(Recurso *r) {
    if (!r) return;
    if (atomic_fetch_sub_explicit(&r->refs, 1, memory_order_acq_rel) == 1) {
        free(r->datos);
        free(r);
    }
}
