spin_lock(&dev->lock);
p = kmalloc(sizeof(*p), GFP_ATOMIC);   /* no duerme; puede fallar más fácil */
if (!p) {
	spin_unlock(&dev->lock);       /* libera antes de salir por error */
	return -ENOMEM;
}
p->id = id;
list_add(&p->nodo, &dev->cola);
spin_unlock(&dev->lock);
