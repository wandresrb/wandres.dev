#include <linux/usb.h>

static const struct usb_device_id skel_ids[] = {
	{ USB_DEVICE(0x0525, 0xa4a5) },               /* por vendor y product */
	{ USB_INTERFACE_INFO(USB_CLASS_HID, 0, 0) },  /* o por clase de interfaz */
	{ }                                           /* centinela terminador */
};
MODULE_DEVICE_TABLE(usb, skel_ids);
