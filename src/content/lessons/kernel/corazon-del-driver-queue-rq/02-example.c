static blk_status_t sbd_queue_rq(struct blk_mq_hw_ctx *hctx,
				 const struct blk_mq_queue_data *bd)
{
	struct request *rq = bd->rq;
	struct sbd_dev *dev = rq->q->queuedata;	/* el estado que pasamos a alloc_disk */
	blk_status_t status = BLK_STS_OK;

	blk_mq_start_request(rq);		/* en curso: arranca el timeout */

	/* ... procesar la peticion ... */

	blk_mq_end_request(rq, status);		/* completa: bio_endio y libera el tag */
	return BLK_STS_OK;			/* despacho aceptado (ver ultima seccion) */
}
