static int platform_match(struct device *dev, const struct device_driver *drv)
{
	struct platform_device *pdev = to_platform_device(dev);
	struct platform_driver *pdrv = to_platform_driver(drv);

	/* 1. anulacion manual desde el usuario (driver_override) */
	if (pdev->driver_override)
		return !strcmp(pdev->driver_override, drv->name);

	/* 2. por device tree: compara compatible contra of_match_table */
	if (of_driver_match_device(dev, drv))
		return 1;

	/* 3. por ACPI, para el hardware no enumerable de x86 */
	if (acpi_driver_match_device(dev, drv))
		return 1;

	/* 4. por la id_table del propio platform driver */
	if (pdrv->id_table)
		return platform_match_id(pdrv->id_table, pdev) != NULL;

	/* 5. ultimo recurso: por nombre, el metodo de los board files */
	return !strcmp(pdev->name, drv->name);
}
