static const struct of_device_id acme_of_match[] = {
	{ .compatible = "acme,uart-9000" },
	{ .compatible = "acme,uart-generic" },
	{ /* centinela: el bucle de comparacion para al ver .compatible nulo */ }
};
MODULE_DEVICE_TABLE(of, acme_of_match);   /* habilita el autoload por udev */

static struct platform_driver acme_driver = {
	.probe  = acme_probe,
	.remove = acme_remove,
	.driver = {
		.name           = "acme-uart",
		.of_match_table = acme_of_match,
	},
};
