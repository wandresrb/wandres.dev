urb = usb_alloc_urb(0, GFP_KERNEL);          /* 0 = sin paquetes iso */
if (!urb)
	return -ENOMEM;

buf = usb_alloc_coherent(udev, len, GFP_KERNEL, &urb->transfer_dma);
if (!buf) {
	usb_free_urb(urb);
	return -ENOMEM;
}

usb_fill_bulk_urb(urb, udev,
		  usb_rcvbulkpipe(udev, dev->bulk_in_addr),
		  buf, len, skel_read_complete, dev);
urb->transfer_flags |= URB_NO_TRANSFER_DMA_MAP;  /* el buffer ya es coherente */
