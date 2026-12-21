static bool sensor_volatile_reg(struct device *dev, unsigned int reg)
{
	switch (reg) {
	case SENSOR_REG_STATUS:      /* lo mueve el hardware: nunca cachear */
	case SENSOR_REG_DATA:
		return true;
	default:
		return false;
	}
}

static bool sensor_writeable_reg(struct device *dev, unsigned int reg)
{
	return reg <= SENSOR_REG_CTRL;   /* mas alla es de solo lectura */
}

static const struct regmap_config cfg = {
	.reg_bits = 8,
	.val_bits = 8,
	.max_register = 0x7f,
	.cache_type    = REGCACHE_MAPLE,
	.volatile_reg  = sensor_volatile_reg,
	.writeable_reg = sensor_writeable_reg,
};
