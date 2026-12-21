spin_lock_irq(&dev->lock);      /* desactiva sin guardar */
dev->registros++;
spin_unlock_irq(&dev->lock);    /* REACTIVA siempre: solo seguro si sabes
                                   que las IRQ estaban activas al entrar */
