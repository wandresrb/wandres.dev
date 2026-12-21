atomic_store_explicit(&listo, 1, memory_order_release);   // "publica" lo anterior
if (atomic_load_explicit(&listo, memory_order_acquire))    // "adquiere" lo publicado
    usar(datos);   // garantizado ver lo que el otro hilo escribió antes del release
