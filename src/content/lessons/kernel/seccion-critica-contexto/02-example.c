spin_lock(&dev->lock);

buf = kmalloc(4096, GFP_KERNEL);   /* MAL: puede bloquear reclamando memoria */
if (copy_to_user(dst, buf, n))     /* MAL: un fallo de página duerme */
	...;
mutex_lock(&dev->cfg_mutex);       /* MAL: un mutex duerme si está cogido */
msleep(10);                        /* MAL: dormir explícito, obvio */
p = vmalloc(size);                 /* MAL: vmalloc puede dormir */

spin_unlock(&dev->lock);
