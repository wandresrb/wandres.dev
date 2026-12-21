static irqreturn_t mi_handler(int irq, void *dev_id)
{
	struct mi_dispositivo *dev = dev_id;

	/* PROHIBIDO aquí, porque cada línea puede dormir:            */
	/* mutex_lock(&dev->lock);   -> los mutex duermen si hay pugna */
	/* kmalloc(n, GFP_KERNEL);   -> puede bloquear haciendo reclaim */
	/* copy_to_user(u, k, n);    -> puede provocar un fallo de página */
	/* msleep(1);                -> duerme; "scheduling while atomic" */

	spin_lock(&dev->lock);         /* correcto: el spinlock no duerme */
	dev->eventos++;
	spin_unlock(&dev->lock);
	return IRQ_HANDLED;
}
