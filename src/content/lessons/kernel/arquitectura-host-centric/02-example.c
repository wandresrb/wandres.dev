/* include/uapi/linux/usb/ch9.h — el host fija la velocidad al enumerar */
enum usb_device_speed {
	USB_SPEED_UNKNOWN = 0,
	USB_SPEED_LOW, USB_SPEED_FULL,   /* 1.5 y 12 Mbit/s */
	USB_SPEED_HIGH,                  /* 480 Mbit/s  (USB 2.0) */
	USB_SPEED_WIRELESS,              /* obsoleto */
	USB_SPEED_SUPER,                 /* 5 Gbit/s   (USB 3.0) */
	USB_SPEED_SUPER_PLUS,            /* 10+ Gbit/s (USB 3.1 y superior) */
};
