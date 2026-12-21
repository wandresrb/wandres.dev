static int __init sbd_init(void)
{
	int err;

	sbd_major = register_blkdev(0, "sbd");	/* major dinamico para /proc/devices */
	if (sbd_major < 0)
		return sbd_major;

	sbd = kzalloc(sizeof(*sbd), GFP_KERNEL);
	if (!sbd) { err = -ENOMEM; goto out_unregister; }

	sbd->data = vzalloc(SBD_SIZE);		/* el almacen, a ceros */
	if (!sbd->data) { err = -ENOMEM; goto out_free_dev; }

	err = sbd_setup_tagset(sbd);
	if (err)
		goto out_free_data;

	err = sbd_create_disk(sbd);		/* llama a add_disk: el ultimo paso */
	if (err)
		goto out_free_tagset;

	pr_info("sbd: /dev/sbd0 listo, %u sectores\n", SBD_NSECTORS);
	return 0;

out_free_tagset:
	blk_mq_free_tag_set(&sbd->tag_set);
out_free_data:
	vfree(sbd->data);
out_free_dev:
	kfree(sbd);
out_unregister:
	unregister_blkdev(sbd_major, "sbd");
	return err;
}

static void __exit sbd_exit(void)
{
	del_gendisk(sbd->disk);			/* deja de aceptar E/S y drena la cola */
	put_disk(sbd->disk);			/* suelta la referencia al gendisk */
	blk_mq_free_tag_set(&sbd->tag_set);	/* libera las colas */
	vfree(sbd->data);
	kfree(sbd);
	unregister_blkdev(sbd_major, "sbd");
}

module_init(sbd_init);
module_exit(sbd_exit);
MODULE_LICENSE("GPL");
