function createTick(ms: number): Accessor<number> {
  const [n, setN] = createSignal(0);
  const id = setInterval(() => setN((x) => x + 1), ms);
  onCleanup(() => clearInterval(id));
  return n;
}
