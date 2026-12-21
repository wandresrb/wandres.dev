/* lado del kernel: todo fd multiplexable expone f_op->poll */
static __poll_t mi_poll(struct file *f, struct poll_table_struct *pt)
{
	struct mi_dev *d = f->private_data;
	__poll_t mask = 0;

	poll_wait(f, &d->rwq, pt);           /* inscribe al que espera en la cola */
	if (hay_datos(d))
		mask |= EPOLLIN | EPOLLRDNORM;   /* legible ahora mismo */
	if (hay_hueco(d))
		mask |= EPOLLOUT | EPOLLWRNORM;  /* escribible ahora mismo */
	return mask;
}
