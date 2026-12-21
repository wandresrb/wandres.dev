struct usb_device {
	int			devnum;       /* direccion 1..127 en el bus */
	enum usb_device_speed	speed;
	struct usb_device	*parent;      /* el hub del que cuelga; NULL si es root */
	struct usb_bus		*bus;
	struct usb_host_config	*actconfig;   /* la configuracion activa */
	struct usb_host_endpoint *ep_in[16];  /* endpoints de entrada, por numero */
	struct usb_host_endpoint *ep_out[16]; /* endpoints de salida */
	u8			portnum;
	u8			level;        /* nivel en el arbol de hubs */
	int			maxchild;     /* puertos, si este dispositivo es hub */
	/* ... */
};
