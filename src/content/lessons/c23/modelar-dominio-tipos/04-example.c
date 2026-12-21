/* mutex.h: opaco pero instanciable por valor */
typedef struct { alignas(void *) unsigned char _almacen[48]; } Mutex;
