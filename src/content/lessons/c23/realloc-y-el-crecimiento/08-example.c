// INCORRECTO: si realloc falla, v->datos pasa a ser nulo
// y la direccion del bloque original se pierde para siempre.
v->datos = realloc(v->datos, nueva * sizeof *v->datos);
if (!v->datos) return false;
