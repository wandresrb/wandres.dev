#include <libaio.h>
io_context_t ctx = 0;
io_setup(128, &ctx);

struct iocb cb, *lista[1] = { &cb };
io_prep_pread(&cb, fd, buf, 4096, 0);   /* describe una lectura */

io_submit(ctx, 1, lista);               /* enviar */
struct io_event ev[1];
io_getevents(ctx, 1, 1, ev, NULL);      /* recoger: ev[0].res = bytes o -errno */
