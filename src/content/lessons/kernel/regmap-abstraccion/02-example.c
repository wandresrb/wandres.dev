#include <linux/regmap.h>

static const struct regmap_config sensor_regmap_config = {
	.reg_bits = 8,           /* la direccion de registro ocupa 8 bits */
	.val_bits = 8,           /* cada registro son 8 bits */
	.max_register = 0x7f,    /* ultimo registro valido */
};
