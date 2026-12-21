// React: memoizar para evitar recalcular en cada render
const total = useMemo(() => items.reduce((a, b) => a + b.precio, 0), [items]);
