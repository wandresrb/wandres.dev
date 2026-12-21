const total = createMemo(() => props.total); // MAL: nodo inútil
<p>{props.total}</p>                          // BIEN: ya es reactivo
