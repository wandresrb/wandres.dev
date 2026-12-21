struct disperso {
	char  a;      /* offset 0, mas 3 bytes de relleno */
	int   b;      /* offset 4                         */
	char  c;      /* offset 8, mas 3 de relleno final */
};                    /* sizeof 12, alignof 4             */

struct compacto {
	int   b;      /* offset 0 */
	char  a;      /* offset 4 */
	char  c;      /* offset 5, mas 2 de relleno final */
};                    /* sizeof 8, alignof 4              */
