/* En hardware real la completion es asincrona y ocurre en dos tiempos: */

/* 1) en queue_rq: lanzar y volver, SIN completar todavia */
static blk_status_t real_queue_rq(struct blk_mq_hw_ctx *hctx,
				  const struct blk_mq_queue_data *bd)
{
	blk_mq_start_request(bd->rq);
	programar_dma_y_tocar_timbre(bd->rq);	/* la E/S sigue en vuelo */
	return BLK_STS_OK;			/* despachada, no terminada */
}

/* 2) en la IRQ de fin: avisar a blk-mq, que difiere el remate al softirq */
static irqreturn_t real_isr(int irq, void *data)
{
	struct request *rq = averiguar_request_completada(data);

	blk_mq_complete_request(rq);		/* -> softirq -> .complete -> end_request */
	return IRQ_HANDLED;
}
