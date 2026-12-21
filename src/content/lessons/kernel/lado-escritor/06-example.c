static LIST_HEAD(lista);
static DEFINE_SPINLOCK(lista_lock);

/* Lector: sin bloqueo */
rcu_read_lock();
list_for_each_entry_rcu(n, &lista, lista) {
	if (n->clave == k)
		usar(n->valor);
}
rcu_read_unlock();

/* Escritor: insertar */
spin_lock(&lista_lock);
list_add_rcu(&nuevo->lista, &lista);
spin_unlock(&lista_lock);

/* Escritor: borrar y diferir liberacion */
spin_lock(&lista_lock);
list_del_rcu(&n->lista);
spin_unlock(&lista_lock);
kfree_rcu(n, rcu);
