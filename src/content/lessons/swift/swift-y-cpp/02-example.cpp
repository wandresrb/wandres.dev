// geometria.h
#include <vector>
struct Punto { double x, y; double norma() const; };
std::vector<Punto> muestrear(int n);
