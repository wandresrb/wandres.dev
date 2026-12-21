static void mi_remove(struct mi_dev *d)
{
	del_gendisk(d->disk);            /* despublica; espera cierres pendientes */
	blk_mq_free_tag_set(&d->tag_set);/* libera el sbitmap y las colas hardware */
	put_disk(d->disk);               /* suelta la referencia; libera si es la ultima */
}
