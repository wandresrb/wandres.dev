static blk_status_t mi_queue_rq(struct blk_mq_hw_ctx *hctx,
				const struct blk_mq_queue_data *bd)
{
	struct request *rq = bd->rq;
	struct bio_vec bv;
	struct req_iterator iter;

	blk_mq_start_request(rq);                /* arranca el reloj de timeout */

	rq_for_each_segment(bv, rq, iter) {      /* recorre todos los segmentos */
		/* ... programar el DMA de bv hacia/desde el hardware ... */
	}
	return BLK_STS_OK;   /* aceptada; BLK_STS_RESOURCE pediria reintento */
}
