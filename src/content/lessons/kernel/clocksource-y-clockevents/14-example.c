clockevents_config_and_register(&mi_ced, 24000000,   /* frecuencia */
				0xf,                 /* delta minimo en ciclos */
				0x7fffffff);         /* delta maximo en ciclos */
