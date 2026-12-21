static const struct regmap_config sensor_spi_config = {
	.reg_bits = 8,
	.val_bits = 8,
	.max_register = 0x7f,
	.read_flag_mask = 0x80,  /* el bit alto del byte de registro marca lectura */
};
