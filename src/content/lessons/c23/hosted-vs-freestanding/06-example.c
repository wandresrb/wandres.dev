#ifdef __STDC_NO_ATOMICS__
   /* no hay _Atomic ni stdatomic.h: toca deshabilitar interrupciones */
#endif
#ifdef __STDC_NO_THREADS__
   /* no hay threads.h: no existe planificador que respalde hilos */
#endif
#ifdef __STDC_NO_VLA__
   /* no hay arrays de longitud variable: la pila es un recurso escaso */
#endif
#ifdef __STDC_NO_COMPLEX__
   /* sin tipos complejos: son opcionales en freestanding */
#endif
