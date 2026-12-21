/* si mi_handler() coge dev->lock, TODO el código de proceso debe usar irqsave */
spin_lock_irqsave(&dev->lock, flags);
...
spin_unlock_irqrestore(&dev->lock, flags);
