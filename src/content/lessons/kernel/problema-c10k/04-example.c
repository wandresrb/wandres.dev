/* volver el descriptor no bloqueante: read/accept devuelven EAGAIN en vez de dormir */
int flags = fcntl(cfd, F_GETFL, 0);
fcntl(cfd, F_SETFL, flags | O_NONBLOCK);
