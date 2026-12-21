/* include/linux/device/bus.h (resumido) */
struct bus_type {
	const char *name;                                 /* aparece en /sys/bus/<name> */
	const struct attribute_group **dev_groups;        /* atributos de sus devices */
	const struct attribute_group **drv_groups;        /* atributos de sus drivers */

	/* EL ARBITRO: decide si este device casa con este driver */
	int  (*match)(struct device *dev, const struct device_driver *drv);
	int  (*uevent)(const struct device *dev, struct kobj_uevent_env *env);
	int  (*probe)(struct device *dev);
	void (*remove)(struct device *dev);
	const struct dev_pm_ops *pm;
};

/* al iniciar el modulo del bus */
static struct bus_type mi_bus = {
	.name  = "mi_bus",
	.match = mi_match,
};
bus_register(&mi_bus);   /* crea /sys/bus/mi_bus con devices/ y drivers/ */
