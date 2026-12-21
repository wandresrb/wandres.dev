#include <fcntl.h>

int p[2];
pipe(p);                                  /* la tuberia: fontaneria interna */

for (;;) {
	/* fichero -> tuberia: mueve REFERENCIAS a paginas del page cache */
	ssize_t in = splice(file_fd, NULL, p[1], NULL, 65536,
	                    SPLICE_F_MOVE | SPLICE_F_MORE);
	if (in <= 0)
		break;

	/* tuberia -> socket: consume esas referencias hacia el sk_buff */
	while (in > 0) {
		ssize_t out = splice(p[0], NULL, sock_fd, NULL, in,
		                    SPLICE_F_MOVE | SPLICE_F_MORE);
		if (out < 0)
			goto err;
		in -= out;
	}
}
