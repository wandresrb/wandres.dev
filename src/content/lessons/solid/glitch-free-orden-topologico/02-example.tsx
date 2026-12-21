const [a, setA] = createSignal(1);
const b = createMemo(() => a() * 2);
const c = createMemo(() => a() + 10);
const d = createMemo(() => b() + c());   // depende de a por DOS caminos
