struct vring {
	unsigned int num;             /* tamano de la cola, potencia de dos */
	struct vring_desc  *desc;     /* tabla de descriptores */
	struct vring_avail *avail;    /* el driver publica aqui */
	struct vring_used  *used;     /* el device completa aqui */
};
