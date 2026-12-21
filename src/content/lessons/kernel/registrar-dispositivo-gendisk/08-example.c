int ret = add_disk(d->disk);   /* __must_check: puede fallar, compruébalo */
if (ret) {
	put_disk(d->disk);
	blk_mq_free_tag_set(&d->tag_set);
	return ret;
}
/* a partir de aqui existe /dev/mibloque0 y sus particiones /dev/mibloque0p1... */
