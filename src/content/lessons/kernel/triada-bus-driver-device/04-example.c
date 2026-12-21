/* include/linux/device/driver.h (resumido) */
struct device_driver {
	const char		*name;
	const struct bus_type	*bus;              /* a que bus pertenece */
	struct module		*owner;

	const struct of_device_id *of_match_table; /* con que dispositivos casa */
	const struct acpi_device_id *acpi_match_table;

	int  (*probe)(struct device *dev);         /* enlazar: arranca el hardware */
	void (*remove)(struct device *dev);        /* desenlazar: lo apaga */
	const struct dev_pm_ops *pm;
	struct driver_private	*p;                /* lista de los devices que gobierna */
};

driver_register(&mi_driver.driver);   /* lo inscribe en la lista del bus */
