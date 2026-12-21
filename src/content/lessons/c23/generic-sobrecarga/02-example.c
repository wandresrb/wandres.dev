#define nombre_del_tipo(x) _Generic((x),            \
        int:          "int",                        \
        unsigned:     "unsigned",                   \
        double:       "double",                     \
        char *:       "cadena",                     \
        default:      "otro")

printf("%s\n", nombre_del_tipo(3));       /* int */
printf("%s\n", nombre_del_tipo(3.0));     /* double */
printf("%s\n", nombre_del_tipo("hola"));  /* cadena */
