unsigned int val;
int ret;

ret = regmap_read(map, SENSOR_REG_WHOAMI, &val);
if (ret)
	return ret;

ret = regmap_write(map, SENSOR_REG_CTRL, 0x01);

/* lee-modifica-escribe bajo el candado interno del regmap */
ret = regmap_update_bits(map, SENSOR_REG_CTRL,
			 SENSOR_MODE_MASK, SENSOR_MODE_CONT);

/* rafaga contigua en una sola operacion de bus */
u8 raw[6];
ret = regmap_bulk_read(map, SENSOR_REG_DATA, raw, sizeof(raw));
