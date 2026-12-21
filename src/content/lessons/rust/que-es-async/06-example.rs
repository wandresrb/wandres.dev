// Intuicion del coste (no es codigo, es una cuenta de servilleta):
//   10_000 hilos  x  2 MiB de pila  =  ~20 GiB reservados solo en pilas
//   10_000 tareas x  ~300 bytes     =  ~3 MiB para representar lo mismo
