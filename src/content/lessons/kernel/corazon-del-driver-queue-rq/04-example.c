static blk_status_t sbd_queue_rq(struct blk_mq_hw_ctx *hctx,
				 const struct blk_mq_queue_data *bd)
{
	struct request *rq = bd->rq;
	struct sbd_dev *dev = rq->q->queuedata;
	loff_t pos = blk_rq_pos(rq) << SBD_SECTOR_SHIFT;   /* sector inicial a bytes */
	struct req_iterator iter;
	struct bio_vec bvec;
	blk_status_t status = BLK_STS_OK;

	blk_mq_start_request(rq);

	/* rechazar lo que se salga del almacen: E/S fuera de rango */
	if (pos + blk_rq_bytes(rq) > SBD_SIZE) {
		status = BLK_STS_IOERR;
		goto done;
	}

	/* recorrer TODOS los segmentos de TODOS los bio de la request */
	rq_for_each_segment(bvec, rq, iter) {
		void *kaddr = bvec_kmap_local(&bvec);	/* mapea la pagina del segmento */

		if (rq_data_dir(rq) == WRITE)
			memcpy(dev->data + pos, kaddr, bvec.bv_len);   /* usuario -> disco */
		else
			memcpy(kaddr, dev->data + pos, bvec.bv_len);   /* disco -> usuario */

		kunmap_local(kaddr);
		pos += bvec.bv_len;			/* avanzar el cursor del disco */
	}

done:
	blk_mq_end_request(rq, status);
	return BLK_STS_OK;
}
