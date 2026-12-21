static DEFINE_SPINLOCK(cfg_lock);        /* serializa escritores entre si */
static struct config __rcu *cfg;

static int actualizar(int nuevo_valor)
{
	struct config *viejo, *nuevo;

	nuevo = kmalloc(sizeof(*nuevo), GFP_KERNEL);
	if (!nuevo)
		return -ENOMEM;

	spin_lock(&cfg_lock);
	viejo = rcu_dereference_protected(cfg, lockdep_is_held(&cfg_lock));
	*nuevo = *viejo;                 /* Copy */
	nuevo->valor = nuevo_valor;      /* Update */
	rcu_assign_pointer(cfg, nuevo);  /* publica de forma atomica */
	spin_unlock(&cfg_lock);

	synchronize_rcu();               /* espera a los lectores del viejo */
	kfree(viejo);                    /* seguro: nadie lo mira ya */
	return 0;
}
