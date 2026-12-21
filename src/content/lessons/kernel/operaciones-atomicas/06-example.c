atomic_inc(&contador);      /* +1 atomico, cura el lost update */
atomic_dec(&contador);      /* -1 atomico */
atomic_add(5, &contador);   /* += 5 */
atomic_sub(2, &contador);   /* -= 2 */
