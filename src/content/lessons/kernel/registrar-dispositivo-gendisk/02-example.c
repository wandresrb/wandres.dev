static const struct blk_mq_ops mi_mq_ops = {
	.queue_rq = mi_queue_rq,     /* el driver recibe aqui cada peticion */
	.complete = mi_complete,     /* epilogo del completado */
};

static int mi_init_colas(struct mi_dev *d)
{
	memset(&d->tag_set, 0, sizeof(d->tag_set));
	d->tag_set.ops          = &mi_mq_ops;
	d->tag_set.nr_hw_queues = 1;               /* un disco simple: una cola */
	d->tag_set.queue_depth  = 128;
	d->tag_set.numa_node    = NUMA_NO_NODE;
	d->tag_set.cmd_size     = sizeof(struct mi_cmd);
	d->tag_set.flags        = BLK_MQ_F_SHOULD_MERGE;
	return blk_mq_alloc_tag_set(&d->tag_set);   /* reserva los tags del sbitmap */
}
