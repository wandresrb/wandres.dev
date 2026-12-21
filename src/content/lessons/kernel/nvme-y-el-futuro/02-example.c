/* include/linux/blk-mq.h — dos niveles de colas, sin lock global */
struct blk_mq_ctx {			/* cola de SOFTWARE, una por CPU */
	struct list_head	rq_lists[HCTX_MAX_TYPES];
	unsigned int		cpu;
	/* cada CPU encola en la suya: cero contencion entre nucleos */
};

struct blk_mq_hw_ctx {			/* cola de HARDWARE, una por cola del dispositivo */
	struct blk_mq_tags	*tags;	/* los tags de las peticiones en vuelo */
	unsigned int		queue_num;
	/* blk-mq mapea las colas de software a estas */
};
