// React: memoizar para no recalcular en cada render
const total = useMemo(() => items.reduce(suma, 0), [items]);

// Solid: los items son un signal; el derivado se recalcula solo si cambian
const total = createMemo(() => items().reduce(suma, 0));
// y si es barato, ni memo: const total = () => items().reduce(suma, 0);
