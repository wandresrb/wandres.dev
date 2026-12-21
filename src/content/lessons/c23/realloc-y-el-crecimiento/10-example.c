int *tmp = realloc(v->datos, nueva * sizeof *v->datos);
if (!tmp) return false;      // v sigue siendo un vector valido
v->datos     = tmp;
v->capacidad = nueva;
