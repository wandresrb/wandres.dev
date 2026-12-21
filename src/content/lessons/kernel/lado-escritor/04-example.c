struct nodo {
	u32 clave;
	int valor;
	struct list_head lista;
	struct rcu_head rcu;         /* necesario para call_rcu/kfree_rcu */
};

static void liberar_nodo(struct rcu_head *head)
{
	struct nodo *n = container_of(head, struct nodo, rcu);

	kfree(n);
}

/* ...tras desenlazar n bajo el lock de escritura... */
call_rcu(&n->rcu, liberar_nodo);   /* difiere la liberacion, no bloquea */

/* Si el callback solo hace kfree, hay un atajo sin escribir funcion: */
kfree_rcu(n, rcu);                 /* equivalente idiomatico */
