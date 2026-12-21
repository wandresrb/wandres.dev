static const struct net_device_ops mi_netdev_ops = {
	.ndo_open		= mi_open,          /* ip link set up */
	.ndo_stop		= mi_stop,          /* ip link set down */
	.ndo_start_xmit		= mi_start_xmit,    /* transmitir un skb */
	.ndo_get_stats64	= mi_get_stats64,   /* contadores para ip -s link */
	.ndo_set_mac_address	= eth_mac_addr,     /* helper generico de Ethernet */
	.ndo_validate_addr	= eth_validate_addr,
	.ndo_change_mtu		= mi_change_mtu,
};
