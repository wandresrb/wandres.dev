/* include/uapi/linux/usb/ch9.h — el descriptor raiz, 18 bytes */
struct usb_device_descriptor {
	__u8  bLength;
	__u8  bDescriptorType;     /* USB_DT_DEVICE = 0x01 */
	__le16 bcdUSB;             /* version del estandar, p. ej. 0x0320 */
	__u8  bDeviceClass;
	__u8  bDeviceSubClass;
	__u8  bDeviceProtocol;
	__u8  bMaxPacketSize0;     /* tam. maximo del endpoint 0 */
	__le16 idVendor;
	__le16 idProduct;
	__le16 bcdDevice;
	__u8  iManufacturer;       /* indice a un string descriptor */
	__u8  iProduct;
	__u8  iSerialNumber;
	__u8  bNumConfigurations;
} __attribute__ ((packed));
