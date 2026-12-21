/* dispositivo de caracter: el driver ve cada lectura tal cual */
static const struct file_operations char_fops = {
	.owner = THIS_MODULE,
	.read  = mi_char_read,     /* byte a byte, secuencial, sin direccion */
	.write = mi_char_write,
};

/* dispositivo de bloques: NO hay .read ni .write */
static const struct block_device_operations blk_fops = {
	.owner   = THIS_MODULE,
	.open    = mi_blk_open,
	.release = mi_blk_release,
	.ioctl   = mi_blk_ioctl,
	/* la E/S no llega como llamada: llega como struct bio ya construida */
};
