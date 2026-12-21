unsigned head = *cq_head;
/* acquire: no leer ningun CQE antes de haber leido el tail del kernel */
if (head != smp_load_acquire(cq_tail)) {
    struct io_uring_cqe *cqe = &cqes[head & *cq_mask];

    if (cqe->res < 0)
        fprintf(stderr, "fallo: %s\n", strerror(-cqe->res));
    else
        printf("lei %d bytes; etiqueta = 0x%llx\n", cqe->res, cqe->user_data);

    /* release: libera la ranura solo cuando ya lei el CQE entero */
    smp_store_release(cq_head, head + 1);
}
