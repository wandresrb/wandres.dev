unsigned long flags;

spin_lock_irqsave(&dev->lock, flags);   /* IRQs locales off + lock */
dev->contador++;
spin_unlock_irqrestore(&dev->lock, flags);
