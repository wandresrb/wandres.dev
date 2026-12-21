struct bio *bio = bio_alloc(bdev, 1, REQ_OP_READ, GFP_KERNEL);
if (!bio)
	return -ENOMEM;

bio->bi_iter.bi_sector = sector;             /* a que sector del disco */
bio_add_page(bio, page, PAGE_SIZE, 0);       /* de que pagina de RAM */
bio->bi_end_io = mi_endio;                   /* a quien avisar al terminar */
bio->bi_private = ctx;                        /* mi contexto para recuperarlo */
submit_bio(bio);                              /* lo entrego: no bloquea */
