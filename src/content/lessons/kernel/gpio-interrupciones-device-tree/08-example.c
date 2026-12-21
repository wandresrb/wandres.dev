struct gpio_descs *rows = devm_gpiod_get_array(dev, "row", GPIOD_IN);
if (IS_ERR(rows))
        return PTR_ERR(rows);
for (unsigned int i = 0; i < rows->ndescs; i++)
        estado[i] = gpiod_get_value_cansleep(rows->desc[i]);
