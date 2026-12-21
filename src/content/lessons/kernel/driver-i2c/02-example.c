#include <linux/i2c.h>
#include <linux/mod_devicetable.h>
#include <linux/module.h>

#define TMP117_REG_TEMP     0x00
#define TMP117_REG_CONFIG   0x01
#define TMP117_REG_WHOAMI   0x0f
#define TMP117_DEVICE_ID    0x0117

struct tmp117 {
	struct i2c_client *client;
};

static int tmp117_probe(struct i2c_client *client)
{
	struct tmp117 *st;
	s32 id;

	st = devm_kzalloc(&client->dev, sizeof(*st), GFP_KERNEL);
	if (!st)
		return -ENOMEM;
	st->client = client;
	i2c_set_clientdata(client, st);

	/* el WHO_AM_I confirma que hay de verdad un TMP117 en esta direccion */
	id = i2c_smbus_read_word_swapped(client, TMP117_REG_WHOAMI);
	if (id < 0)
		return dev_err_probe(&client->dev, id, "no responde el WHO_AM_I\n");
	if (id != TMP117_DEVICE_ID)
		return dev_err_probe(&client->dev, -ENODEV,
				     "id inesperado 0x%04x\n", id);

	dev_info(&client->dev, "TMP117 en 0x%02x\n", client->addr);
	return 0;
}

static void tmp117_remove(struct i2c_client *client)
{
	/* devm_ libera lo asignado; aqui solo iria el apagado activo del chip */
}
