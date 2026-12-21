spin_lock_bh(&dev->lock);      /* desactiva softirqs/tasklets en este núcleo */
dev->cola_rx++;                /* dato compartido con, p. ej., el softirq NET_RX */
spin_unlock_bh(&dev->lock);
