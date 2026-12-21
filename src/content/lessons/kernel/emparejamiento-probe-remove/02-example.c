/* drivers/base/dd.c — la ultima palabra la tiene el bus */
static inline int driver_match_device(const struct device_driver *drv,
				      struct device *dev)
{
	/* si el bus no define match, todo device casa con todo driver del bus */
	return drv->bus->match ? drv->bus->match(dev, drv) : 1;
}
