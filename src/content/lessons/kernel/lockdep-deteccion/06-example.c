spin_lock(&x);                 /* deja la clase como irq-unsafe   */
spin_lock_irqsave(&x, flags);  /* compatible con uso en hardirq   */
