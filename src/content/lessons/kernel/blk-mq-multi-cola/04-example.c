/* el driver declara cuantas colas hardware tiene el dispositivo */
struct blk_mq_tag_set set = {
	.ops         = &mi_mq_ops,
	.nr_hw_queues = num_possible_cpus(),  /* NVMe: una cola por CPU */
	.queue_depth = 1024,                  /* comandos en vuelo por cola */
	.cmd_size    = sizeof(struct mi_cmd), /* datos privados por peticion */
	.numa_node   = NUMA_NO_NODE,
	.flags       = BLK_MQ_F_SHOULD_MERGE,
};
