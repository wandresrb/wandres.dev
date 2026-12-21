if (!i2c_check_functionality(client->adapter,
			     I2C_FUNC_SMBUS_WORD_DATA))
	return -EOPNOTSUPP;
