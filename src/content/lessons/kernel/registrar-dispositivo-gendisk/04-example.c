struct queue_limits lim = {
	.logical_block_size = 512,
	.max_hw_sectors     = 1024,        /* 512 KiB por peticion */
	.io_min             = 512,
	.io_opt             = 0,
};

d->disk = blk_mq_alloc_disk(&d->tag_set, &lim, d);   /* queue + gendisk + limits */
if (IS_ERR(d->disk)) {
	blk_mq_free_tag_set(&d->tag_set);
	return PTR_ERR(d->disk);
}
