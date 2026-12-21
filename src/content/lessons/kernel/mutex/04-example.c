#include <linux/mutex.h>

struct dispositivo {
	struct mutex	lock;
	unsigned char	buffer[256];
	size_t		len;
};

static struct dispositivo dev;

static int __init dev_init(void)
{
	mutex_init(&dev.lock);		/* dinámico; para estáticos: DEFINE_MUTEX(dev_lock) */
	return 0;
}

static ssize_t dev_write(struct file *f, const char __user *ubuf,
			 size_t n, loff_t *off)
{
	if (n > sizeof(dev.buffer))
		return -EINVAL;

	/* interruptible: si llega una señal mientras dormimos esperando el
	 * lock, abortamos limpiamente en vez de quedar colgados sin matar. */
	if (mutex_lock_interruptible(&dev.lock))
		return -ERESTARTSYS;

	/* sección crítica: PUEDE dormir. copy_from_user (nivel 12) puede
	 * provocar un fallo de página y bloquear; con un mutex es legal. */
	if (copy_from_user(dev.buffer, ubuf, n)) {
		mutex_unlock(&dev.lock);
		return -EFAULT;
	}
	dev.len = n;

	mutex_unlock(&dev.lock);
	return n;
}
