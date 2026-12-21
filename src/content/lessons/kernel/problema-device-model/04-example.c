/* include/linux/device.h (resumido) */
struct device {
	struct kobject		kobj;      /* base comun: nombre, refcount, sysfs */
	struct device		*parent;   /* EL ESLABON QUE FALTABA */
	const struct bus_type	*bus;      /* como esta conectado    */
	struct device_driver	*driver;   /* quien lo gobierna, o NULL */
	dev_t			devt;      /* major:minor para /dev  */
	void	(*release)(struct device *dev);
	/* ...decenas de campos mas... */
};
