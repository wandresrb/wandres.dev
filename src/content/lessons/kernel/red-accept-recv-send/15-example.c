/* send_zc: la NIC transmite desde tu búfer sin copiarlo al socket; ideal para payloads grandes */
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
io_uring_prep_send_zc(sqe, fd, buf, len, 0, 0);
io_uring_submit(&ring);
/* Llegan DOS CQE: el resultado del envío, y otro con IORING_CQE_F_NOTIF avisando */
/* de que el búfer ya se puede reutilizar (sus páginas dejaron de estar en vuelo en la NIC) */
