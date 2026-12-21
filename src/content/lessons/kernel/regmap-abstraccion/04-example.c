/* variante I2C */
map = devm_regmap_init_i2c(client, &sensor_regmap_config);

/* variante SPI: misma config, misma logica despues */
map = devm_regmap_init_spi(spi, &sensor_regmap_config);

/* variante mapeada en memoria, un IP dentro del SoC */
map = devm_regmap_init_mmio(dev, base, &sensor_regmap_config);

if (IS_ERR(map))
	return PTR_ERR(map);
