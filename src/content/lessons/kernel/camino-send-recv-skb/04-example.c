struct sk_buff {
	unsigned char	*head;     /* inicio del buffer fisico */
	unsigned char	*data;     /* inicio de los datos vivos (cabecera actual) */
	unsigned int	 len;      /* longitud total: lineal + fragmentos */
	unsigned int	 data_len; /* solo la parte en fragmentos paginados */
	sk_buff_data_t	 tail;     /* fin de los datos vivos */
	sk_buff_data_t	 end;      /* fin del buffer, antes de skb_shared_info */
};
