struct completion {
	unsigned int		done;	/* contador; 0 = aún no ha ocurrido */
	struct swait_queue_head	wait;
};
