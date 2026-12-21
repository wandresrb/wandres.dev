/* salida: forzar una linea de reset y soltarla */
gpiod_direction_output(reset, 1);   /* activa el reset (nivel logico 1) */
udelay(10);
gpiod_set_value(reset, 0);          /* libera el reset */

/* entrada: muestrear el estado de un pin */
gpiod_direction_input(sense);
int activo = gpiod_get_value(sense);   /* 1 = activo segun la polaridad del DT */
