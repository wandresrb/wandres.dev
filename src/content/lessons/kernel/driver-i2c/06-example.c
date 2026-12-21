/* leer y escribir un registro de 8 bits */
s32 cfg = i2c_smbus_read_byte_data(client, TMP117_REG_CONFIG);
int ret = i2c_smbus_write_byte_data(client, TMP117_REG_CONFIG, 0x02);

/* leer 16 bits big-endian: el sensor manda el MSB primero */
s32 raw = i2c_smbus_read_word_swapped(client, TMP117_REG_TEMP);

/* leer un bloque contiguo de golpe */
u8 buf[6];
int n = i2c_smbus_read_i2c_block_data(client, 0x08, sizeof(buf), buf);
