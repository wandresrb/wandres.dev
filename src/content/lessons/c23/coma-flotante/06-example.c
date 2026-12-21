#include <float.h>
#include <stdio.h>

int main(void) {
    printf("float : %2d bits de mantisa, eps %g, %d digitos\n",
           FLT_MANT_DIG, FLT_EPSILON, FLT_DIG);
    printf("double: %2d bits de mantisa, eps %g, %d digitos\n",
           DBL_MANT_DIG, DBL_EPSILON, DBL_DIG);
}
