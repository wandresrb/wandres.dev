typedef struct Table {
  CommonHeader;
  lu_byte flags;       /* cache de metametodos ausentes */
  lu_byte lsizenode;   /* log2 del tamano de la parte hash */
  unsigned int alimit; /* limite de la parte array */
  TValue *array;       /* parte array: SOLO valores, sin claves */
  Node *node;          /* parte hash: clave + valor + enlace */
  Node *lastfree;      /* por debajo de aqui no quedan huecos libres */
  struct Table *metatable;
  GCObject *gclist;
} Table;
