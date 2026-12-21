/* hilo_dos, DESPUES: orden canonico, lock_a antes que lock_b */
spin_lock(&dev->lock_a);
spin_lock(&dev->lock_b);
