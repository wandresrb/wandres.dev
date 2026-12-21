/* el patologico modelo antiguo, conceptualmente */
spin_lock_irq(q->queue_lock);   /* TODAS las CPUs pelean por este cerrojo */
list_add_tail(&rq->queuelist, &q->queue_head);
spin_unlock_irq(q->queue_lock);
/* con 64 nucleos y 1 millon de IOPS, este cerrojo es el sistema entero */
