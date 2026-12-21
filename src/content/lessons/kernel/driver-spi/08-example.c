/* escribir n bytes y leer n bytes, por separado */
ret = spi_write(spi, tx, n);
ret = spi_read(spi, rx, n);

/* escribir y LUEGO leer, con CS mantenido: el patron de registro */
u8 cmd = AD7292_RD | reg;
u8 rx[2];
ret = spi_write_then_read(spi, &cmd, 1, rx, sizeof(rx));

/* atajos de una linea para registros pequenos */
u8  v8  = spi_w8r8(spi, cmd);        /* escribe 8 bits, lee 8 */
u16 v16 = spi_w8r16be(spi, cmd);     /* escribe 8, lee 16 big-endian */
