u64 estado;

estado = 0x00000000FFFFFFFFULL;              /* podría emitirse en dos mitades */
WRITE_ONCE(estado, 0x00000000FFFFFFFFULL);   /* garantiza una única escritura */
