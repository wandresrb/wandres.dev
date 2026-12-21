static int tmp117_read_reg(struct i2c_client *client, u8 reg, u16 *val)
{
	u8 rx[2];
	struct i2c_msg msgs[] = {
		{
			.addr  = client->addr,
			.flags = 0,           /* escritura: el puntero de registro */
			.len   = 1,
			.buf   = &reg,
		}, {
			.addr  = client->addr,
			.flags = I2C_M_RD,    /* lectura con start repetido implicito */
			.len   = 2,
			.buf   = rx,
		},
	};
	int ret = i2c_transfer(client->adapter, msgs, ARRAY_SIZE(msgs));
	if (ret != ARRAY_SIZE(msgs))
		return ret < 0 ? ret : -EIO;

	*val = (rx[0] << 8) | rx[1];  /* big-endian, MSB primero */
	return 0;
}
