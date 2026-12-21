#include <linux/cleanup.h>

static ssize_t dev_write(struct file *f, const char __user *ubuf,
			 size_t n, loff_t *off)
{
	guard(mutex)(&dev.lock);	/* se suelta solo al volver, en cualquier return */

	if (copy_from_user(dev.buffer, ubuf, n))
		return -EFAULT;		/* aquí el mutex ya se libera solo */
	dev.len = n;
	return n;			/* y aquí también */
}
