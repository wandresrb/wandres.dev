/* drivers/base/dd.c — really_probe, esencia */
static int really_probe(struct device *dev, const struct device_driver *drv)
{
	dev->driver = drv;                  /* apuesta: este driver gobernara el device */

	if (dev->bus->probe)
		ret = dev->bus->probe(dev);     /* algunos buses interponen su probe */
	else if (drv->probe)
		ret = drv->probe(dev);          /* el caso habitual: el probe del driver */

	if (ret) {
		dev->driver = NULL;             /* la apuesta falla: se deshace todo */
		goto probe_failed;
	}

	driver_bound(dev);                  /* sella: enlaces en sysfs y notificacion */
	return 0;
}
