/* Drenar los completados encontrados por el sondeo, en bloque */
struct io_uring_cqe *cqe;
unsigned head, vistos = 0;
io_uring_for_each_cqe(&ring, head, cqe) {
	/* ...procesar cqe->res, uno por E/S completada... */
	vistos++;
}
io_uring_cq_advance(&ring, vistos);       /* avanza la cola de completado de golpe */
