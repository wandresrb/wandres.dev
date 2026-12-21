/* net/socket.c, simplificado */
int __sys_socket(int family, int type, int protocol)
{
	struct socket *sock;
	int retval = sock_create(family, type & SOCK_TYPE_MASK, protocol, &sock);

	if (retval < 0)
		return retval;
	return sock_map_fd(sock, /* flags */ 0);  /* crea struct file y devuelve el fd */
}
