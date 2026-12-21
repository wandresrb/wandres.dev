/* escribir hasta EAGAIN; activar EPOLLOUT solo si queda pendiente */
static void intentar_escribir(struct conn *c)
{
	while (c->pend_len > 0) {
		ssize_t n = write(c->fd, c->pend + c->pend_off, c->pend_len);
		if (n > 0) { c->pend_off += n; c->pend_len -= n; continue; }
		if (n < 0 && errno == EAGAIN) {              /* buffer lleno: pedir aviso */
			modificar_interes(c, EPOLLIN | EPOLLOUT | EPOLLET);
			return;
		}
		if (n < 0 && errno != EINTR) { cerrar(c); return; }
	}
	modificar_interes(c, EPOLLIN | EPOLLET);         /* drenado: dejar de vigilar OUT */
}
