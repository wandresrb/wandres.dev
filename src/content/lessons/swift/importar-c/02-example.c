// incluye/geo.h
typedef struct { double x, y; } Punto;
typedef struct Region Region;              // tipo opaco: definicion oculta

Region *region_crear(const char *nombre);
void    region_liberar(Region *r);
double  region_area(const Region *r, const Punto *vertices, size_t n);
