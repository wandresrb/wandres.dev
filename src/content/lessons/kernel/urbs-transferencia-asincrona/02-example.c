/* include/linux/usb.h — los campos publicos que maneja un driver */
struct urb {
	struct usb_device *dev;             /* (in)  dispositivo destino */
	unsigned int pipe;                  /* (in)  endpoint mas direccion mas tipo */
	int status;                         /* (out) resultado, 0 = exito */
	unsigned int transfer_flags;        /* (in)  URB_NO_TRANSFER_DMA_MAP... */
	void *transfer_buffer;              /* (in)  buffer de datos */
	dma_addr_t transfer_dma;            /* (in)  su direccion de bus */
	u32 transfer_buffer_length;         /* (in)  bytes a transferir */
	u32 actual_length;                  /* (out) bytes realmente movidos */
	usb_complete_t complete;            /* (in)  callback de completado */
	void *context;                      /* (in)  dato privado para el callback */
	/* ... campos de iso y de uso interno del core ... */
};
