static atomic64_t bytes_totales = ATOMIC64_INIT(0);

atomic64_add(len, &bytes_totales);        /* suma atomica de 64 bits */
s64 total = atomic64_read(&bytes_totales);
