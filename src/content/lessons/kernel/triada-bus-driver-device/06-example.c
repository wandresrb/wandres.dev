/* include/linux/device.h (resumido) */
struct device {
	struct kobject		kobj;      /* ES un kobject: nombre, refcount, sysfs */
	struct device		*parent;   /* posicion en el arbol fisico */
	const struct bus_type	*bus;      /* como esta conectado */
	struct device_driver	*driver;   /* quien lo gobierna, o NULL si sin enlazar */
	struct device_private	*p;        /* enganche a las listas del bus */
	dev_t			devt;      /* major:minor para el nodo en /dev */
	struct class		*class;    /* que hace, funcionalmente */
	void	(*release)(struct device *dev);
};

device_register(&mi_dev);   /* lo publica: sysfs, uevent, e intenta emparejar */
