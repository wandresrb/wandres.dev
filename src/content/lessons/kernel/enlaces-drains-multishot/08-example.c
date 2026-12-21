sqe->flags |= IOSQE_IO_DRAIN;        /* barrera: espera a que TODO lo previo del ring complete */
