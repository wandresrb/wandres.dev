static char mensaje[256] = "hola desde el kernel\n";

static ssize_t mi_read(struct file *file, char __user *buf,
                       size_t len, loff_t *offset)
{
	size_t disponible = strlen(mensaje);

	if (*offset >= disponible)
		return 0;                 /* fin: no queda nada por leer */
	if (len > disponible - *offset)
		len = disponible - *offset;

	if (copy_to_user(buf, mensaje + *offset, len))
		return -EFAULT;           /* dirección de usuario inválida */

	*offset += len;
	return len;                       /* nº de bytes leídos */
}
