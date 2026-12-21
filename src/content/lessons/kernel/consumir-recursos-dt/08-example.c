#include <linux/gpio/consumer.h>

struct gpio_desc *reset;

/* el sufijo "reset" busca la propiedad reset-gpios; arranca en estado activo */
reset = devm_gpiod_get(dev, "reset", GPIOD_OUT_HIGH);
if (IS_ERR(reset))
	return dev_err_probe(dev, PTR_ERR(reset), "sin gpio de reset\n");

fsleep(10);                              /* mantener el reset un instante */
gpiod_set_value_cansleep(reset, 0);      /* soltar el reset: el kernel ajusta la polaridad */
