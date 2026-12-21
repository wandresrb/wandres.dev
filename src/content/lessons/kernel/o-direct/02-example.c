/* abre saltandose el page cache */
int fd = open("/var/lib/db/tablespace", O_RDWR | O_DIRECT);
