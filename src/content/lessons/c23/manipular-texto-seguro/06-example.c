char ruta[64];
int r = snprintf(ruta, sizeof ruta, "%s/%s.log", dir, nombre);

if (r < 0)                  { /* error de codificacion */ }
else if ((size_t)r >= sizeof ruta) { /* TRUNCADO: r es lo que HABRIA escrito */ }
