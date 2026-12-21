struct control {
	bool         activo   : 1;   /* C23 admite bool como tipo de campo */
	unsigned     modo     : 3;   /* 0..7                               */
	unsigned     prioridad: 4;
	unsigned              : 0;   /* campo anonimo de ancho cero:
	                                fuerza el salto a la siguiente
	                                unidad de almacenamiento           */
	unsigned     reservado: 8;
};
