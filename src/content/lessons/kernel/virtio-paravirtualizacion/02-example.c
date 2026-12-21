/* include/uapi/linux/virtio_ring.h: un descriptor de la virtqueue */
struct vring_desc {
	__virtio64 addr;    /* direccion fisica de invitado del buffer */
	__virtio32 len;     /* longitud en bytes */
	__virtio16 flags;   /* VRING_DESC_F_NEXT, _WRITE, _INDIRECT */
	__virtio16 next;    /* encadena varios descriptores en uno logico */
};
