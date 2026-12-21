struct usb_ctrlrequest {
	__u8  bRequestType;   /* direccion, tipo (standard/class/vendor), destinatario */
	__u8  bRequest;       /* el codigo de peticion */
	__le16 wValue;
	__le16 wIndex;
	__le16 wLength;       /* bytes de la etapa de datos */
} __attribute__ ((packed));
