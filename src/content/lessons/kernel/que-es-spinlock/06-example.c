spin_lock(&dev->lock);
/* sección crítica: exclusión total, en este núcleo y en todos los demás */
dev->contador++;
list_add(&nodo->cola, &dev->cola);
spin_unlock(&dev->lock);
