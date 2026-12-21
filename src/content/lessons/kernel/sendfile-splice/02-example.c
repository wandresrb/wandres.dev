#include <sys/sendfile.h>

off_t off = 0;
ssize_t sent;

/* Copia in_fd -> out_fd dentro del kernel, sin buffer de usuario */
while ((sent = sendfile(sock_fd, file_fd, &off, len)) > 0)
	len -= sent;   /* 'off' avanza solo; reintenta hasta agotar */
