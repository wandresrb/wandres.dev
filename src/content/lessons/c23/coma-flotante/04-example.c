#include <math.h>

double x = NAN;
x == x;             // false, siempre
isnan(x);           // la forma correcta de preguntarlo
isfinite(x);        // descarta infinitos y NaN de una vez
