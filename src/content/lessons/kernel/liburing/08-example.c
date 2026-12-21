/* patron de bucle de eventos: cosechar en lote lo que haya listo */
struct io_uring_cqe *cqe;
unsigned head, contados = 0;

io_uring_submit_and_wait(&ring, 1);        /* envia lo pendiente y espera al menos 1 */

io_uring_for_each_cqe(&ring, head, cqe) {
    struct conexion *c = io_uring_cqe_get_data(cqe);  /* recupera tu contexto */
    atender(c, cqe->res);
    contados++;
}
io_uring_cq_advance(&ring, contados);      /* avanza la cabeza de golpe */
