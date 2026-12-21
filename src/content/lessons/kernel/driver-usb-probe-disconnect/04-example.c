static struct usb_driver skel_driver = {
	.name       = "usb-skel",
	.id_table   = skel_ids,
	.probe      = skel_probe,
	.disconnect = skel_disconnect,
	.suspend    = skel_suspend,     /* opcional: gestion de energia */
	.resume     = skel_resume,
	.supports_autosuspend = 1,
};
module_usb_driver(skel_driver);
