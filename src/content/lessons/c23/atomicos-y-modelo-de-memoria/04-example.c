static Config *config;                 /* dato normal, NO atomico */
static atomic_bool listo = false;

void productor(void) {
    config = construir_config();                        /* 1 */
    atomic_store_explicit(&listo, true, memory_order_release);   /* 2 */
}

void consumidor(void) {
    if (atomic_load_explicit(&listo, memory_order_acquire))      /* 3 */
        usar(config);                                   /* 4: ve lo de 1 */
}
