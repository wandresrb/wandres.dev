/* Hilo 1: transferir de A hacia B */
spin_lock(&a->lock);
spin_lock(&b->lock);
mover(a, b);
spin_unlock(&b->lock);
spin_unlock(&a->lock);
