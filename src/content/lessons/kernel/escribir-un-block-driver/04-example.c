static const struct blk_mq_ops sbd_mq_ops = {
	.queue_rq = sbd_queue_rq,	/* la funcion que atiende una request (nivel 36.4) */
};

static int sbd_setup_tagset(struct sbd_dev *dev)
{
	struct blk_mq_tag_set *set = &dev->tag_set;

	memset(set, 0, sizeof(*set));
	set->ops		= &sbd_mq_ops;
	set->nr_hw_queues	= 1;		/* una cola: no hay paralelismo real */
	set->queue_depth	= 128;		/* hasta 128 peticiones en vuelo */
	set->numa_node		= NUMA_NO_NODE;
	set->cmd_size		= 0;		/* sin datos privados por request */
	set->flags		= 0;		/* sin BLK_MQ_F_BLOCKING: no dormimos en queue_rq */

	return blk_mq_alloc_tag_set(set);	/* reserva las estructuras de las colas */
}
