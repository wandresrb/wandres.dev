function Contador() {
  const [count, setCount] = createSignal(0);

  const valor = count();  // FOTO: se evalua una vez, vale 0 para siempre

  return (
    <>
      <p>Roto: {valor}</p>       {/* nunca cambia */}
      <p>Vivo: {count()}</p>     {/* se actualiza con cada setCount */}
      <button onClick={() => setCount(count() + 1)}>+1</button>
    </>
  );
}
