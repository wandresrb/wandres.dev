/* fs/select.c, esquema de do_poll: en cada llamada se recorre TODO el conjunto */
for (;;) {
	for (i = 0; i < n; i++)
		mask = vfs_poll(fds[i].file, &table);  /* f_op->poll: inscribe y consulta, O(n) */
	if (hay_listos || agotado_el_timeout)
		break;
	schedule_timeout(...);                     /* duerme; al despertar recorre otra vez */
}
poll_freewait(&table);   /* al volver, DESINSCRIBE todo: nada persiste entre llamadas */
