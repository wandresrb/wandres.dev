struct config *p;

rcu_read_lock();
p = rcu_dereference(cfg);
if (p)
	consumir(p->valor);
rcu_read_unlock();
/* A partir de aqui, 'p' ya NO es valido: podria liberarse */
