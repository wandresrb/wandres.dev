/* API antigua basada en enteros: DEPRECADA y en proceso de retirada */
#define LED_GPIO 42        /* numero magico, global, atado a este SoC */

if (gpio_request(LED_GPIO, "status-led"))
        return -EBUSY;
gpio_direction_output(LED_GPIO, 0);
gpio_set_value(LED_GPIO, 1);   /* escribe el nivel CRUDO: ignora la polaridad */
/* ...y no olvidar nunca: */
gpio_free(LED_GPIO);
