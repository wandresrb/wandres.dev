/* include/linux/backing-dev-defs.h: el escritor por dispositivo */
struct bdi_writeback {
	struct backing_dev_info *bdi;
	unsigned long           state;
	struct delayed_work     dwork;   /* la funcion wb_workfn corre aqui */
	struct list_head        b_dirty; /* inodos sucios de este dispositivo */
	/* ... */
};
