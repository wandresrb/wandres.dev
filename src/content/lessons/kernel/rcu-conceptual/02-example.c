/* Escritor: publicar */
struct config *nuevo = kmalloc(sizeof(*nuevo), GFP_KERNEL);
nuevo->valor = 42;                 /* (1) inicializa el objeto */
rcu_assign_pointer(cfg, nuevo);    /* (2) publica con barrera de release */

/* Lector: suscribirse */
struct config *p = rcu_dereference(cfg);   /* barrera de dependencia */
if (p)
	usar(p->valor);            /* garantizado: ve el 42, no basura */
