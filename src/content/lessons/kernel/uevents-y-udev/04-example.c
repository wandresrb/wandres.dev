/* bus->uevent o dev->type->uevent: enriquece el evento antes de emitirlo */
static int mi_bus_uevent(const struct device *dev, struct kobj_uevent_env *env)
{
	/* MODALIAS deja que udev invoque modprobe con el modulo adecuado */
	return add_uevent_var(env, "MODALIAS=mibus:%s", dev_name(dev));
}

/* drivers/base/core.c — para un device con nodo, el core añade lo esencial (idea) */
if (MAJOR(dev->devt)) {
	add_uevent_var(env, "MAJOR=%u", MAJOR(dev->devt));
	add_uevent_var(env, "MINOR=%u", MINOR(dev->devt));
	add_uevent_var(env, "DEVNAME=%s", dev_name(dev));
}
