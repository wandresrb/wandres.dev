void sumar_maximo(atomic_int *m, int candidato) {
    int actual = atomic_load_explicit(m, memory_order_relaxed);
    while (candidato > actual &&
           !atomic_compare_exchange_weak_explicit(
               m, &actual, candidato,
               memory_order_release, memory_order_relaxed))
        ;                       /* si falla, actual ya trae el valor fresco */
}
