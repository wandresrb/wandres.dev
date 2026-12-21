static int skel_probe(struct usb_interface *intf,
		      const struct usb_device_id *id)
{
	struct usb_device *udev = interface_to_usbdev(intf);
	struct usb_endpoint_descriptor *bulk_in, *bulk_out;
	struct usb_skel *dev;
	int ret;

	dev = kzalloc(sizeof(*dev), GFP_KERNEL);
	if (!dev)
		return -ENOMEM;

	kref_init(&dev->kref);                 /* conteo propio, ver disconnect */
	dev->udev = usb_get_dev(udev);         /* +1 referencia al dispositivo */
	dev->intf = intf;

	ret = usb_find_common_endpoints(intf->cur_altsetting,
					&bulk_in, &bulk_out, NULL, NULL);
	if (ret) {
		dev_err(&intf->dev, "faltan los endpoints bulk esperados\n");
		goto error;
	}
	dev->bulk_in_addr  = bulk_in->bEndpointAddress;
	dev->bulk_out_addr = bulk_out->bEndpointAddress;

	usb_set_intfdata(intf, dev);           /* estado privado por interfaz */
	dev_info(&intf->dev, "usb-skel enlazado\n");
	return 0;

error:
	usb_put_dev(dev->udev);
	kfree(dev);
	return ret;                            /* rechaza la interfaz */
}
