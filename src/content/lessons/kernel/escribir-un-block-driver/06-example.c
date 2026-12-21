static const struct block_device_operations sbd_fops = {
	.owner = THIS_MODULE,
};

static int sbd_create_disk(struct sbd_dev *dev)
{
	struct queue_limits lim = {
		.logical_block_size	= 1 << SBD_SECTOR_SHIFT,
		.physical_block_size	= 1 << SBD_SECTOR_SHIFT,
	};
	struct gendisk *disk;

	/* crea la request_queue y el gendisk, ambos ligados al tag_set */
	disk = blk_mq_alloc_disk(&dev->tag_set, &lim, dev);
	if (IS_ERR(disk))
		return PTR_ERR(disk);

	dev->disk		= disk;
	disk->major		= sbd_major;
	disk->first_minor	= 0;
	disk->minors		= 1;
	disk->fops		= &sbd_fops;
	disk->private_data	= dev;
	snprintf(disk->disk_name, DISK_NAME_LEN, "sbd0");
	set_capacity(disk, SBD_NSECTORS);	/* tamaño en sectores de 512 B */

	/* publica el disco: a partir de aqui /dev/sbd0 existe y recibe E/S */
	return add_disk(disk);
}
