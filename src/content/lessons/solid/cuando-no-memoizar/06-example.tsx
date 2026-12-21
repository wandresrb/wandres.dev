// React: memoizas para sobrevivir al re-render
const total = useMemo(() => precio * (1 + iva), [precio, iva]);
const onClick = useCallback(() => enviar(id), [id]);

// Solid: el componente corre una vez; nada de esto hace falta
const total = () => precio() * (1 + iva());
const onClick = () => enviar(id()); // identidad ya estable
