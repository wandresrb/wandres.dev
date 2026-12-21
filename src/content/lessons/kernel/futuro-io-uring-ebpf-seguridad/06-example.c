/* Zero-copy receive (zcrx): la NIC deposita datos en memoria de usuario, sin copia */
struct io_uring_zcrx_ifq_reg reg = {
	.if_idx = if_nametoindex("eth0"),
	.if_rxq = 0,                 /* cola RX dedicada al flujo, dirigida por steering de la NIC */
};
syscall(__NR_io_uring_register, ring.ring_fd, IORING_REGISTER_ZCRX_IFQ, &reg, 1);
