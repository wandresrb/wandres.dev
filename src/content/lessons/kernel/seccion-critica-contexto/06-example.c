/* BIEN: duerme lo que haga falta SIN el lock */
nodo = kmalloc(sizeof(*nodo), GFP_KERNEL);
if (!nodo)
	return -ENOMEM;
nodo->id = id;

spin_lock(&dev->lock);
list_add(&nodo->cola, &dev->cola);   /* solo punteros: acotado y rapidísimo */
spin_unlock(&dev->lock);
