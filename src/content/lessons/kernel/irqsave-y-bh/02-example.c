/* contexto de proceso */
spin_lock(&dev->lock);
/* ... justo aquí, en este mismo núcleo, LLEGA la interrupción ... */
dev->registros++;
spin_unlock(&dev->lock);
