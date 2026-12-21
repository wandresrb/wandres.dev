/* MAL: la doble evaluacion de la macro clasica sigue ahi */
#define maximo(a, b) _Generic((a),                       \
        int:    ((a) > (b) ? (a) : (b)),                 \
        double: ((a) > (b) ? (a) : (b)))

int i = 0;
int m = maximo(i++, 5);   /* i se incrementa dos veces */
