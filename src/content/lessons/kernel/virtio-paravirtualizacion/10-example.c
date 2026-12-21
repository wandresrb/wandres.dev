static struct virtio_driver virtio_net_driver = {
	.driver.name = KBUILD_MODNAME,
	.id_table    = id_table,        /* VIRTIO_ID_NET */
	.probe       = virtnet_probe,
	.remove      = virtnet_remove,
	.config_changed = virtnet_config_changed,
};
module_virtio_driver(virtio_net_driver);   /* registra en el bus virtio */
