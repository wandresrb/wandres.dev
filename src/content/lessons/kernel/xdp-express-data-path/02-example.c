/* lo que ve el programa eBPF: contexto reducido y estable */
struct xdp_md {
	__u32 data;             /* inicio del paquete */
	__u32 data_end;         /* fin del paquete */
	__u32 data_meta;        /* metadatos por delante del paquete */
	__u32 ingress_ifindex;  /* interfaz de entrada */
	__u32 rx_queue_index;   /* cola de RX que lo entrego */
};
