typedef struct {
    unsigned gp_offset;      /* bytes ya consumidos de los registros enteros */
    unsigned fp_offset;      /* idem de los vectoriales */
    void    *overflow_arg_area;  /* argumentos que llegaron por la pila */
    void    *reg_save_area;      /* los 176 bytes volcados por va_start */
} va_list_impl;
