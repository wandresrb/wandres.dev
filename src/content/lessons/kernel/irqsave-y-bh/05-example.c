unsigned long flags;

spin_lock_irqsave(&dev->lock, flags);   /* guarda el estado IRQ y las desactiva */
dev->registros++;
spin_unlock_irqrestore(&dev->lock, flags); /* restaura el estado previo */
