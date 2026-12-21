// React defensivo: cada pieza envuelta para no recomputar
const filas = useMemo(() => items.map(fila), [items]);
const onPick = useCallback((id) => elegir(id), []);
// ...y un React.memo en cada hijo para cortar la propagacion del render
