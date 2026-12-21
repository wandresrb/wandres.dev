typedef struct TValue {
  Value value_;   /* 8 bytes utiles */
  lu_byte tt_;    /* 1 byte de etiqueta */
                  /* 7 bytes de relleno invisible */
} TValue;         /* total: 16 bytes */
