static void skel_read_complete(struct urb *urb)
{
	struct usb_skel *dev = urb->context;

	switch (urb->status) {
	case 0:
		break;                    /* exito: urb->actual_length bytes validos */
	case -ECONNRESET:             /* URB cancelado con usb_unlink_urb */
	case -ENOENT:                 /* URB cancelado con usb_kill_urb */
	case -ESHUTDOWN:              /* el dispositivo se desconecto */
		return;                   /* no reenviar: nos vamos */
	default:
		dev_warn(&dev->intf->dev, "estado %d\n", urb->status);
	}

	/* procesar dev->buf[0 .. urb->actual_length] */
	/* para una lectura continua, reenviar aqui el mismo urb */
	usb_submit_urb(urb, GFP_ATOMIC);   /* atomico: estamos en interrupcion */
}
