struct platform_device {
	const char	*name;        /* nombre para el emparejamiento clasico */
	int		id;           /* instancia, o PLATFORM_DEVID_NONE */
	struct device	dev;          /* el dispositivo generico embebido */
	u32		num_resources;
	struct resource	*resource;    /* registros e IRQ declarados a mano */
	/* ... */
};
