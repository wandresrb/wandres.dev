/* campo: bits 3 a 5 del registro CTRL */
static const struct reg_field sensor_gain = REG_FIELD(SENSOR_REG_CTRL, 3, 5);

struct regmap_field *gain;
unsigned int g;

gain = devm_regmap_field_alloc(dev, map, sensor_gain);
if (IS_ERR(gain))
	return PTR_ERR(gain);

regmap_field_write(gain, 0x2);       /* toca solo los bits 3 a 5, el resto intacto */
regmap_field_read(gain, &g);
