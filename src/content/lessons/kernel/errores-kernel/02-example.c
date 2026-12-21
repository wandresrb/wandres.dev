int hacer_algo(struct dispositivo *dev)
{
	if (!dev)
		return -EINVAL;      /* argumento inválido */
	if (dev->ocupado)
		return -EBUSY;       /* recurso ocupado */
	return 0;                    /* éxito */
}
