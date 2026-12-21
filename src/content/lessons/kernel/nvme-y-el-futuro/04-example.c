/* drivers/nvme/host/pci.c — una cola NVMe es un par de anillos SQ/CQ */
struct nvme_queue {
	struct nvme_dev		*dev;
	struct nvme_command	*sq_cmds;	/* anillo de envio: comandos */
	struct nvme_completion	*cqes;		/* anillo de fin: resultados */
	dma_addr_t		sq_dma_addr;
	dma_addr_t		cq_dma_addr;
	u32 __iomem		*q_db;		/* doorbell: avisa al dispositivo */
	u16			q_depth;
	u16			qid;
	u16			sq_tail;	/* donde escribe el software */
	u16			cq_head;	/* donde lee el software */
	u8			cq_phase;
};
