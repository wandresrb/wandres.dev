/* include/uapi/linux/virtio_blk.h: cabecera de una petición de bloque */
struct virtio_blk_outhdr {
	__virtio32 type;    /* VIRTIO_BLK_T_IN leer, VIRTIO_BLK_T_OUT escribir */
	__virtio32 ioprio;
	__virtio64 sector;  /* sector inicial en el disco virtual */
};
