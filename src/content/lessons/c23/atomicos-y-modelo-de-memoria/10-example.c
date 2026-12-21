for (size_t i = 0; i < n; i++)
    atomic_store_explicit(&salida[i], calcular(i), memory_order_relaxed);

atomic_thread_fence(memory_order_release);      /* una sola barrera */
atomic_store_explicit(&listo, true, memory_order_relaxed);
