struct usb_endpoint_descriptor {
	__u8  bLength;
	__u8  bDescriptorType;    /* USB_DT_ENDPOINT = 0x05 */
	__u8  bEndpointAddress;   /* bit 7 = direccion, bits 0..3 = numero */
	__u8  bmAttributes;       /* bits 0..1 = tipo de transferencia */
	__le16 wMaxPacketSize;    /* bytes por paquete */
	__u8  bInterval;          /* periodo de sondeo (int/iso) */
} __attribute__ ((packed));
