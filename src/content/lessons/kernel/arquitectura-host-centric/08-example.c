/* include/linux/usb.h — las cuatro capas anidadas, tal como las ve el kernel */
struct usb_host_config {
	struct usb_config_descriptor desc;
	struct usb_interface *interface[USB_MAXINTERFACES];  /* sus interfaces */
};
struct usb_interface {
	struct usb_host_interface *altsetting;      /* array de alt settings */
	struct usb_host_interface *cur_altsetting;  /* el activo ahora mismo */
	unsigned num_altsetting;
	struct device dev;                          /* el driver se enlaza AQUI */
};
struct usb_host_interface {
	struct usb_interface_descriptor desc;
	struct usb_host_endpoint *endpoint;         /* sus endpoints */
};
