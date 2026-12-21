/* cabecera de configuracion, el unico sitio con condicionales */
#if defined(__linux__) || defined(__APPLE__)
    #define PROYECTO_TIENE_MMAP 1
#else
    #define PROYECTO_TIENE_MMAP 0
#endif

/* codigo de aplicacion: sin una sola directiva */
if (PROYECTO_TIENE_MMAP && tam >= UMBRAL_MMAP)
    return cargar_mapeado(ruta, tam);
return cargar_leyendo(ruta, tam);
