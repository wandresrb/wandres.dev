/* pedir la proxima interrupcion dentro de delta nanosegundos */
static int programar(struct clock_event_device *dev, u64 delta_ns)
{
	u64 ciclos = ((u64)delta_ns * dev->mult) >> dev->shift;
	return dev->set_next_event(ciclos, dev);
}
