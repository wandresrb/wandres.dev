struct config __rcu *cfg;     /* anotado para sparse */

/* Dentro de rcu_read_lock(): */
p = rcu_dereference(cfg);

/* Cuando tienes el lock de escritura, no hace falta la barrera de lectura: */
p = rcu_dereference_protected(cfg, lockdep_is_held(&cfg_lock));

/* Variante que documenta bajo que condicion es seguro: */
p = rcu_dereference_check(cfg, lockdep_is_held(&cfg_lock));

/* En codigo de inicializacion sin lectores concurrentes: */
p = rcu_dereference_raw(cfg);
