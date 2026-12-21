ret = usb_control_msg(udev, usb_rcvctrlpipe(udev, 0),
		      USB_REQ_GET_STATUS,               /* bRequest */
		      USB_DIR_IN | USB_TYPE_STANDARD,   /* bRequestType */
		      0, 0, buf, 2, USB_CTRL_GET_TIMEOUT);
