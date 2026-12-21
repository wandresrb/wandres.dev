/* linea temporal, sin solape entre hilos:       */
/* hilo 1:  spin_lock(&a); spin_lock(&b); ...     */   /* lockdep aprende  a -> b */
/* hilo 2:  spin_lock(&b); spin_lock(&a); ...     */   /* cierra el ciclo  b -> a */
