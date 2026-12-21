struct usb_endpoint_descriptor *bulk_in, *bulk_out;
int ret;

ret = usb_find_common_endpoints(intf->cur_altsetting,
				&bulk_in, &bulk_out, NULL, NULL);
if (ret)
	return ret;   /* la interfaz no tiene el par bulk esperado */
