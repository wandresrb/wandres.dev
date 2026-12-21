function Precio(props: { base: number; iva: number }) {
  const total = createMemo(() => props.base * (1 + props.iva));
  return <span>{total()}</span>;
}
