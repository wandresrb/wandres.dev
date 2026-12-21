struct device *dev = &pdev->dev;
u32 fifo_depth;
const char *mode;

if (of_property_read_u32(dev->of_node, "acme,fifo-depth", &fifo_depth))
	fifo_depth = 16;   /* la propiedad falta: valor por defecto sensato */

if (of_property_read_string(dev->of_node, "acme,mode", &mode))
	mode = "rs232";

/* variante generica fwnode: identica logica, sirve para device tree y ACPI */
device_property_read_u32(dev, "acme,fifo-depth", &fifo_depth);
