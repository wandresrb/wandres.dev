/* Lo que io_uring_submit hace por dentro con SQPOLL */
if (IO_URING_READ_ONCE(*ring.sq.kflags) & IORING_SQ_NEED_WAKEUP)
	io_uring_enter(ring.ring_fd, 0, 0, IORING_ENTER_SQ_WAKEUP, NULL);
/* si el hilo sigue activo, ni una syscall: submit es una simple escritura en memoria */
