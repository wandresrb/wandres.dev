function Contador() {
  const [count, setCount] = createSignal(0);
  const doble = () => count() * 2;          // derivado: solo una funcion

  return (
    <div>
      <button onClick={() => setCount((n) => n + 1)}>+1</button>
      <p>Valor {count()} y su doble {doble()}</p>
    </div>
  );
}
