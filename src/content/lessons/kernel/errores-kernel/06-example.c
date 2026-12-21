int inicializar(void)
{
	int ret;

	buf = kmalloc(1024, GFP_KERNEL);
	if (!buf)
		return -ENOMEM;

	ret = registrar_dispositivo();
	if (ret)
		goto liberar_buf;        /* limpia lo ya hecho */

	ret = crear_sysfs();
	if (ret)
		goto desregistrar;

	return 0;                        /* éxito: no se libera nada */

desregistrar:
	desregistrar_dispositivo();
liberar_buf:
	kfree(buf);
	return ret;                      /* devuelve el error original */
}
