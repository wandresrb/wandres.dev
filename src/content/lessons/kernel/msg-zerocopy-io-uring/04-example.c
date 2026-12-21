#include <linux/errqueue.h>

/* El kernel avisa cuando ya no necesita las paginas fijadas */
char control[128];
struct msghdr msg = { .msg_control = control, .msg_controllen = sizeof control };

recvmsg(fd, &msg, MSG_ERRQUEUE);

struct cmsghdr *cm = CMSG_FIRSTHDR(&msg);
struct sock_extended_err *serr = (void *)CMSG_DATA(cm);

if (serr->ee_origin == SO_EE_ORIGIN_ZEROCOPY) {
	/* ee_data..ee_info: rango de numeros de envio ya completados */
	uint32_t lo = serr->ee_info, hi = serr->ee_data;
	liberar_buffers_en_rango(lo, hi);   /* ya puedo reusar esas paginas */
}
