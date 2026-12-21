static struct lock_class_key clave_padre;
static struct lock_class_key clave_hijo;

spin_lock_init(&padre->lock);
lockdep_set_class(&padre->lock, &clave_padre);
spin_lock_init(&hijo->lock);
lockdep_set_class(&hijo->lock, &clave_hijo);
