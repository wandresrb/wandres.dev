#include <stdio.h>
#include <stdlib.h>
#include <fcntl.h>
#include <string.h>
#include <liburing.h>

#define TAM 4096

int main(int argc, char *argv[])
{
    if (argc < 2) {
        fprintf(stderr, "uso: %s ARCHIVO\n", argv[0]);
        return 1;
    }

    int fd = open(argv[1], O_RDONLY);
    if (fd < 0) { perror("open"); return 1; }

    struct io_uring ring;
    /* 1. crea el anillo: io_uring_setup + los tres mmap en una sola llamada */
    if (io_uring_queue_init(8, &ring, 0) < 0) {
        perror("io_uring_queue_init");
        return 1;
    }

    char buf[TAM];

    /* 2. toma un SQE libre de la Submission Queue */
    struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);

    /* 3. descríbelo: leer hasta TAM bytes de fd desde el offset 0 */
    io_uring_prep_read(sqe, fd, buf, TAM, 0);
    io_uring_sqe_set_data64(sqe, 42);       /* etiqueta opcional */

    /* 4. publica el SQE: una unica io_uring_enter por debajo */
    io_uring_submit(&ring);

    /* 5. bloquea hasta que llegue la finalizacion */
    struct io_uring_cqe *cqe;
    int ret = io_uring_wait_cqe(&ring, &cqe);
    if (ret < 0) {
        fprintf(stderr, "io_uring_wait_cqe: %s\n", strerror(-ret));
        return 1;
    }

    /* 6. cqe->res es lo que devolveria read(2): bytes, o -errno si fallo */
    if (cqe->res < 0)
        fprintf(stderr, "lectura asincrona fallo: %s\n", strerror(-cqe->res));
    else
        fwrite(buf, 1, cqe->res, stdout);

    /* 7. marca el CQE como visto: avanza la cabeza de la Completion Queue */
    io_uring_cqe_seen(&ring, cqe);

    /* 8. desmonta el anillo y cierra */
    io_uring_queue_exit(&ring);
    close(fd);
    return 0;
}
