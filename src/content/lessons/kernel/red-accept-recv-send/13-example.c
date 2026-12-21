/* Reciclar el búfer bid de vuelta al grupo, disponible para el siguiente recv */
io_uring_buf_ring_add(br, bufs[bid], BUF_SIZE, bid, io_uring_buf_ring_mask(NBUFS), 0);
io_uring_buf_ring_advance(br, 1);
