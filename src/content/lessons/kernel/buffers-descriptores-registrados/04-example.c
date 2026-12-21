/* Pre-registrar N búferes: get_user_pages se ejecuta una vez, aquí y no más */
struct iovec iov[N];
for (int i = 0; i < N; i++) {
	iov[i].iov_base = buffers[i];   /* memoria ya reservada, idealmente alineada a página */
	iov[i].iov_len  = BUF_SIZE;
}
if (io_uring_register_buffers(&ring, iov, N) < 0)
	perror("io_uring_register_buffers");
