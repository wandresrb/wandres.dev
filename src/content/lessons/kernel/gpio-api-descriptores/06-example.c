gpiod_direction_output(priv->status, 1);   /* pasa a salida, valor logico 1 */
gpiod_direction_input(priv->reset);        /* pasa a entrada */
int nivel = gpiod_get_value(priv->reset);  /* 1 = activo, no "5 voltios" */
