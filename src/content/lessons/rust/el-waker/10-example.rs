// El reparto de papeles, en pseudocodigo:
//   [reactor]   epoll_wait(descriptores)  ->  fd listo  ->  waker.wake()
//   [waker]     wake()  ->  encola la tarea en la cola de listas del executor
//   [executor]  saca la tarea de la cola  ->  fut.poll(cx)  ->  Ready o Pending
