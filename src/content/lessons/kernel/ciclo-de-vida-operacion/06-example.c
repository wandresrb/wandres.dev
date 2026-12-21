sq_arr[index] = index;

/* barrera release: publica el SQE ANTES de que el kernel vea el nuevo tail.
   En espacio de usuario es un atomic_store con memory_order_release (C11). */
smp_store_release(sq_tail, tail + 1);
