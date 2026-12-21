/* Hilo 2: transferir de B hacia A  (orden inverso) */
spin_lock(&b->lock);
spin_lock(&a->lock);          /* cierra el circulo con el Hilo 1 */
mover(b, a);
spin_unlock(&a->lock);
spin_unlock(&b->lock);
