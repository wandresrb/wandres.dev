/* el tag reservado indexa directamente el descriptor del hardware */
struct request *rq = blk_mq_alloc_request(q, REQ_OP_READ, 0);
u32 tag = rq->tag;                       /* del sbitmap, unico y en vuelo */
struct nvme_command *cmd = &nvmeq->sq[tag];  /* el tag ES el slot */
