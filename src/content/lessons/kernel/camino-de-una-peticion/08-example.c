/* en el manejador de interrupcion del driver */
struct request *rq = blk_mq_tag_to_rq(tags, tag);  /* el tag localiza la request */
blk_mq_complete_request(rq);                        /* encamina a la CPU emisora */

/* y el epilogo, que el driver invoca con el resultado: */
blk_mq_end_request(rq, BLK_STS_OK);
/*   libera el tag al sbitmap, y llama a bio_endio() en cada bio de la request */
