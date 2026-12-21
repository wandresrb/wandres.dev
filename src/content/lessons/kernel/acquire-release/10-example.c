/* Productor: rellena la ranura y publica el nuevo head */
buf[head & MASK] = item;
smp_store_release(&ring->head, head + 1);   /* publica */

/* Consumidor: lee head con acquire y consume si hay algo */
unsigned int h = smp_load_acquire(&ring->head);
if (h != ring->tail) {
	item = buf[ring->tail & MASK];          /* ve el item, garantizado */
	ring->tail++;
}
