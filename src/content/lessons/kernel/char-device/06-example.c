static struct file_operations mis_fops = {
	.owner   = THIS_MODULE,
	.open    = mi_open,
	.release = mi_release,     /* close */
	.read    = mi_read,
	.write   = mi_write,
	.unlocked_ioctl = mi_ioctl,
};
