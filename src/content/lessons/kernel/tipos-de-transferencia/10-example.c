urb = usb_alloc_urb(NPACKETS, GFP_KERNEL);   /* reserva N paquetes iso */
urb->dev = udev;
urb->pipe = usb_rcvisocpipe(udev, ep->bEndpointAddress);
urb->interval = ep->bInterval;
urb->transfer_flags = URB_ISO_ASAP;          /* programar en cuanto se pueda */
urb->number_of_packets = NPACKETS;
for (i = 0; i < NPACKETS; i++) {
	urb->iso_frame_desc[i].offset = i * psize;
	urb->iso_frame_desc[i].length = psize;   /* tam. esperado por paquete */
}
