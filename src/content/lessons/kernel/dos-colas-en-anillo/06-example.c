/* punteros a los indices compartidos, calculados con los offsets que dio el kernel */
unsigned *sq_head = sq_ring + p.sq_off.head;      /* lo mueve el KERNEL (consumidor) */
unsigned *sq_tail = sq_ring + p.sq_off.tail;      /* lo mueves TU (productor)         */
unsigned *sq_mask = sq_ring + p.sq_off.ring_mask;
unsigned *sq_arr  = sq_ring + p.sq_off.array;

unsigned *cq_head = cq_ring + p.cq_off.head;      /* lo mueves TU (consumidor)        */
unsigned *cq_tail = cq_ring + p.cq_off.tail;      /* lo mueve el KERNEL (productor)   */
unsigned *cq_mask = cq_ring + p.cq_off.ring_mask;
struct io_uring_cqe *cqes = cq_ring + p.cq_off.cqes;
