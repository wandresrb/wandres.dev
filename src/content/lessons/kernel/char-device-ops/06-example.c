static ssize_t mi_write(struct file *file, const char __user *buf,
                        size_t len, loff_t *offset)
{
	if (len > sizeof(mensaje) - 1)
		len = sizeof(mensaje) - 1;    /* valida el tamaño (nivel 12) */

	if (copy_from_user(mensaje, buf, len))
		return -EFAULT;

	mensaje[len] = '\0';
	return len;                            /* nº de bytes escritos */
}
