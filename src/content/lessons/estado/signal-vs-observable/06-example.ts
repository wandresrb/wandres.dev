// Estado con signal: leer es sincrono, derivar es trivial
const items = signal<Item[]>([]);
const total = computed(() => items().reduce((s, i) => s + i.precio, 0));

// El mismo estado con observable: mas ceremonia para algo que "solo es un valor"
const items$ = new BehaviorSubject<Item[]>([]);
const total$ = items$.pipe(map((xs) => xs.reduce((s, i) => s + i.precio, 0)));
