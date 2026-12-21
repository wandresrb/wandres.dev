/* Estilo K&R, 1978: los tipos de los parametros van fuera de la lista */
int suma(a, b)
int a;
int b;
{ return a + b; }

/* Estilo con prototipo, desde C89: el compilador comprueba la llamada */
int suma(int a, int b) { return a + b; }
