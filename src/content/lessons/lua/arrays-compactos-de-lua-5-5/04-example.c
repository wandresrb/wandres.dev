/* Parte hash, empaquetada a mano desde 5.4 */
struct NodeKey {
  Value value_;     /* 8 */
  lu_byte tt_;      /* 1 */
  lu_byte key_tt;   /* 1 */
  int next;         /* 4 */
  Value key_val;    /* 8 */
};                  /* 24 bytes, solo 2 de relleno */
