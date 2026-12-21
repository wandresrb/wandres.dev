usb_anchor_urb(urb, &dev->submitted);   /* registrar antes de enviar */
ret = usb_submit_urb(urb, GFP_KERNEL);
if (ret)
	usb_unanchor_urb(urb);

/* en disconnect o suspend, cancelar todo lo pendiente de una vez */
usb_kill_anchored_urbs(&dev->submitted);
