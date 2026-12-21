static const struct spi_device_id ad7292_id[] = {
	{ "ad7292" },
	{ }
};
MODULE_DEVICE_TABLE(spi, ad7292_id);

static const struct of_device_id ad7292_of_match[] = {
	{ .compatible = "adi,ad7292" },
	{ }
};
MODULE_DEVICE_TABLE(of, ad7292_of_match);

static struct spi_driver ad7292_driver = {
	.driver = {
		.name = "ad7292",
		.of_match_table = ad7292_of_match,
	},
	.probe    = ad7292_probe,
	.id_table = ad7292_id,
};
module_spi_driver(ad7292_driver);

MODULE_DESCRIPTION("Driver minimo del ADC AD7292 por SPI");
MODULE_LICENSE("GPL");
