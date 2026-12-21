#include <linux/iio/iio.h>
#include <linux/i2c.h>
#include <linux/mod_devicetable.h>
#include <linux/bitops.h>

#define TMP_REG_TEMP  0x00

struct tmp_state {
        struct i2c_client *client;
        struct mutex       lock;   /* serializa el acceso al bus */
};
