/* Escritor: inicializa el objeto y PUBLICA el puntero */
p->campo = valor;
rcu_assign_pointer(gp, p);   /* aprox. smp_store_release(&gp, p) */

/* Lector: SE SUSCRIBE al puntero y lo desreferencia */
q = rcu_dereference(gp);     /* READ_ONCE + dependencia de dirección */
usar(q->campo);
