/* MAL: 'p' usado fuera de la seccion */
rcu_read_lock();
p = rcu_dereference(cfg);
rcu_read_unlock();
consumir(p->valor);          /* p pudo liberarse: use-after-free */

/* BIEN: consumir dentro, o anclar con un refcount antes de salir */
rcu_read_lock();
p = rcu_dereference(cfg);
if (p && kref_get_unless_zero(&p->ref))
	guardar_para_mas_tarde(p);   /* ahora 'p' esta anclado por refcount */
rcu_read_unlock();
