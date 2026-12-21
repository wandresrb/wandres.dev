struct queue_limits lim = {
	.logical_block_size  = 4096,   /* el bloque real del medio: un disco 4Kn */
	.physical_block_size = 4096,
	.max_hw_sectors      = 2048,   /* tope por peticion, en sectores de 512 B = 1 MiB */
};
