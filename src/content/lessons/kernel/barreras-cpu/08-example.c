smp_mb__before_atomic();   /* ordena los accesos previos frente al atómico */
atomic_inc(&contador);
smp_mb__after_atomic();    /* ordena el atómico frente a los accesos posteriores */
