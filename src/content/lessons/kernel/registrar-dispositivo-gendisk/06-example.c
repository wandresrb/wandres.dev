static const struct block_device_operations mi_fops = {
	.owner = THIS_MODULE,
	.open  = mi_open,
	.release = mi_release,
	.ioctl = mi_ioctl,
};

d->disk->major        = mi_major;          /* de register_blkdev, o dinamico */
d->disk->first_minor  = 0;
d->disk->minors       = 16;                /* 15 particiones + el disco entero */
d->disk->fops         = &mi_fops;
d->disk->private_data = d;
snprintf(d->disk->disk_name, DISK_NAME_LEN, "mibloque0");

set_capacity(d->disk, d->tam_bytes >> SECTOR_SHIFT);  /* en sectores de 512 B */
