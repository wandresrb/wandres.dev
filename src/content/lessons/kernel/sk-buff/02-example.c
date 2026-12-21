/* Los campos que definen la geometria del bufer (include/linux/skbuff.h, simplificado) */
struct sk_buff {
	unsigned int		len;              /* longitud total: lineal + paginada */
	unsigned int		data_len;         /* solo la parte paginada (frags) */
	__u16			transport_header; /* offset desde head hasta L4 */
	__u16			network_header;   /* offset desde head hasta L3 */
	__u16			mac_header;       /* offset desde head hasta L2 */
	sk_buff_data_t		tail;             /* fin de los datos validos */
	sk_buff_data_t		end;             /* fin del bufer reservado */
	unsigned char		*head, *data;     /* inicio del bufer / inicio de datos */
	unsigned int		truesize;         /* memoria real consumida */
	refcount_t		users;            /* cuantos poseen ESTE skb */
};
