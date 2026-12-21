static int ad7292_read_reg(struct ad7292 *st, u8 reg, u16 *val)
{
	u8 tx[3] = { AD7292_RD | reg, 0, 0 };
	u8 rx[3];
	struct spi_transfer xfer = {
		.tx_buf = tx,
		.rx_buf = rx,
		.len    = sizeof(tx),    /* full-duplex: sale tx, entra rx a la vez */
	};
	struct spi_message msg;
	int ret;

	spi_message_init(&msg);
	spi_message_add_tail(&xfer, &msg);
	ret = spi_sync(st->spi, &msg);   /* baja CS, transfiere, sube CS */
	if (ret)
		return ret;

	*val = (rx[1] << 8) | rx[2];     /* el dato llega tras el byte de comando */
	return 0;
}
