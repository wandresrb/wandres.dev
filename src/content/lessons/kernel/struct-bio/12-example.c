struct bio *hija = bio_alloc(bdev, nr, REQ_OP_READ, GFP_KERNEL);
bio_chain(hija, padre);   /* el completado de hija cuenta hacia el de padre */
submit_bio(hija);
/* padre->bi_end_io no correra hasta que todas sus hijas terminen */
