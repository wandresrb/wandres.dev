/* Anillo de búferes proporcionados: el kernel toma uno libre al llegar el dato */
struct io_uring_buf_ring *br;
int ret;
br = io_uring_setup_buf_ring(&ring, NBUFS, /*bgid=*/1, 0, &ret);
for (int i = 0; i < NBUFS; i++)
	io_uring_buf_ring_add(br, bufs[i], BUF_SIZE, /*bid=*/i,
	                      io_uring_buf_ring_mask(NBUFS), i);
io_uring_buf_ring_advance(br, NBUFS);            /* publica los NBUFS búferes al grupo 1 */
