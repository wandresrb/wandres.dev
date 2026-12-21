/* el unico retorno distinto de OK: rechazar el despacho para reintento */
if (!hay_hueco_en_el_hardware(dev)) {
	blk_mq_stop_hw_queue(hctx);	/* pausa la cola hasta que haya sitio */
	return BLK_STS_RESOURCE;	/* NO llames a end_request: blk-mq reencola */
}
