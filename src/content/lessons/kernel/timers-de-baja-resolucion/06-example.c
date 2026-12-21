static void watchdog_fn(struct timer_list *t)
{
	/* PROHIBIDO aqui, exactamente como en un manejador de IRQ:   */
	/* mutex_lock(...);      -> los mutex duermen                  */
	/* kmalloc(n, GFP_KERNEL); -> puede bloquear en reclaim        */
	/* msleep(10);           -> duerme; scheduling while atomic    */

	spin_lock(&dev->lock);        /* correcto: el spinlock no duerme */
	dev->ticks++;
	spin_unlock(&dev->lock);
}
