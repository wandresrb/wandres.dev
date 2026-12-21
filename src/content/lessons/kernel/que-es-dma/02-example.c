/* PIO: la CPU ejecuta un acceso por cada palabra transferida */
static void leer_pio(struct mi_dev *d, u32 *buf, size_t n)
{
	size_t i;
	for (i = 0; i < n; i++)
		buf[i] = readl(d->regs + REG_DATA);  /* un acceso de CPU por palabra */
}
