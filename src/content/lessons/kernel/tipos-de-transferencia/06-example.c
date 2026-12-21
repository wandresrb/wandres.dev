int actual;
ret = usb_bulk_msg(udev, usb_sndbulkpipe(udev, dev->bulk_out_addr),
		   data, len, &actual, 5000 /* ms */);
