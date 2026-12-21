typedef union Node {
  struct NodeKey {
    Value value_;       /* 8 bytes: el valor */
    lu_byte tt_;        /* 1 byte:  etiqueta del valor */
    lu_byte key_tt;     /* 1 byte:  etiqueta de la clave */
    int next;           /* 4 bytes: enlace de colision */
    Value key_val;      /* 8 bytes: la clave */
  } u;                  /* 24 bytes en total, solo 2 de relleno */
  TValue i_val;         /* acceso al valor como TValue completo */
} Node;
