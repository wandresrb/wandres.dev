#include <stdlib.h>
void *buf;
/* búfer alineado a 4 KiB: posix_memalign, no un malloc cualquiera */
posix_memalign(&buf, 4096, 65536);

/* offset y longitud multiplos del bloque logico */
ssize_t n = pread(fd, buf, 65536, 0);   /* OK: 0 y 65536 alineados */
/* pread(fd, buf, 1000, 3);  ->  EINVAL: ni offset ni longitud alineados */
