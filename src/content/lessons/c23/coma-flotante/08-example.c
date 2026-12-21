#include <float.h>
#include <math.h>
#include <stdbool.h>

bool casi_igual(double a, double b, double tol_rel) {
    double d = fabs(a - b);
    double escala = fmax(fabs(a), fabs(b));
    return d <= tol_rel * escala || d < DBL_EPSILON;   // el segundo término cubre el cero
}
