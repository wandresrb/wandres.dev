static DEFINE_SRCU(mi_srcu);

/* Lector que PUEDE dormir */
int idx = srcu_read_lock(&mi_srcu);
p = srcu_dereference(gp, &mi_srcu);
esperar_io_que_duerme(p);           /* permitido bajo SRCU */
srcu_read_unlock(&mi_srcu, idx);    /* el indice es obligatorio */

/* Escritor */
rcu_assign_pointer(gp, nuevo);
synchronize_srcu(&mi_srcu);         /* o call_srcu(&mi_srcu, ...) */
kfree(viejo);
