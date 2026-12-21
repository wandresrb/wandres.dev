struct usb_host_interface *alt = intf->cur_altsetting;
struct usb_endpoint_descriptor *epd;
int i;

for (i = 0; i < alt->desc.bNumEndpoints; i++) {
	epd = &alt->endpoint[i].desc;
	if (usb_endpoint_is_bulk_in(epd))
		dev_info(&intf->dev, "bulk-in ep 0x%02x, mps %u\n",
			 epd->bEndpointAddress, usb_endpoint_maxp(epd));
}
