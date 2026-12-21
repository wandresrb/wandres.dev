static void skel_disconnect(struct usb_interface *intf)
{
	struct usb_skel *dev = usb_get_intfdata(intf);

	usb_set_intfdata(intf, NULL);
	usb_kill_urb(dev->bulk_urb);        /* aborta E/S en vuelo (nivel 31.4) */
	usb_put_dev(dev->udev);             /* suelta la referencia de probe */
	kref_put(&dev->kref, skel_delete);  /* libera cuando el ultimo fd cierre */
	dev_info(&intf->dev, "usb-skel desenlazado\n");
}
