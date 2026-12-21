rcu_read_lock();
p = rcu_dereference(cfg);

mutex_lock(&m);              /* PROHIBIDO: puede dormir */
kmalloc(n, GFP_KERNEL);     /* PROHIBIDO: GFP_KERNEL puede dormir */
copy_to_user(u, p, n);      /* PROHIBIDO: puede provocar fallo de pagina */
schedule();                 /* PROHIBIDO: cede la CPU */

rcu_read_unlock();
