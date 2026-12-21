#include <linux/module.h>
#include <linux/blkdev.h>
#include <linux/blk-mq.h>
#include <linux/vmalloc.h>

#define SBD_SECTOR_SHIFT   9			/* 512 B por sector */
#define SBD_NSECTORS       (16 * 1024)		/* 8 MiB de disco */
#define SBD_SIZE           (SBD_NSECTORS << SBD_SECTOR_SHIFT)

struct sbd_dev {
	struct blk_mq_tag_set	tag_set;	/* describe las colas */
	struct gendisk		*disk;		/* el disco publicado */
	u8			*data;		/* el almacen en RAM */
};

static int sbd_major;
static struct sbd_dev *sbd;
