/* estilo board file: la descripcion escrita a mano, compilada en el kernel */
static struct resource acme_uart_res[] = {
	{
		.start = 0x50000000,
		.end   = 0x50000fff,
		.flags = IORESOURCE_MEM,   /* los registros: base y tamano */
	},
	{
		.start = 42,
		.end   = 42,
		.flags = IORESOURCE_IRQ,   /* la linea de interrupcion */
	},
};

static struct platform_device acme_uart = {
	.name          = "acme-uart",
	.id            = PLATFORM_DEVID_NONE,
	.num_resources = ARRAY_SIZE(acme_uart_res),
	.resource      = acme_uart_res,
};
