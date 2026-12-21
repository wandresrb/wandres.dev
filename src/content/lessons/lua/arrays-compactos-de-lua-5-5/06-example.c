/* Con arr declarado como puntero a Value, situado en la juntura: */
#define valor_en(arr, idx)  ((arr)[-(idx) - 1])
#define etiqueta_en(arr, idx)  (((char *)(arr))[idx])
