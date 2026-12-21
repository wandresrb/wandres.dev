struct usb_interface_descriptor {
	__u8  bLength;
	__u8  bDescriptorType;    /* USB_DT_INTERFACE = 0x04 */
	__u8  bInterfaceNumber;
	__u8  bAlternateSetting;
	__u8  bNumEndpoints;      /* sin contar el endpoint 0 */
	__u8  bInterfaceClass;    /* HID, Mass Storage, Audio... */
	__u8  bInterfaceSubClass;
	__u8  bInterfaceProtocol;
	__u8  iInterface;
} __attribute__ ((packed));
