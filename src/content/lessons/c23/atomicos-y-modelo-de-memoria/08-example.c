/* x86-64 es de orden total de almacenamiento: solo reordena escritura-lectura.
   Una carga acquire y un almacen release no cuestan ninguna instruccion extra;
   un almacen seq_cst se compila a xchg o exige mfence.                        */

/* AArch64 y POWER son debilmente ordenados: casi todo puede reordenarse.
   Alli acquire y release se compilan a ldar y stlr, y relaxed a ldr y str.    */
