/* Sustituir el búfer de la ranura j sin tocar el resto del pool ya registrado */
struct iovec nuevo = { .iov_base = otro_buf, .iov_len = BUF_SIZE };
io_uring_register_buffers_update_tag(&ring, /*off=*/j, &nuevo, /*tags=*/NULL, 1);
