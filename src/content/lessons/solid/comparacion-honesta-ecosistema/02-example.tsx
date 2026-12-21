// React: el cuerpo REEJECUTA en cada set; el compilador memoiza, no elimina el re-render
function Contador() {
  const [n, setN] = useState(0);
  console.log("cuerpo React"); // se imprime en cada actualizacion
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

// Solid: el cuerpo corre UNA vez; solo la computacion de {n()} se reevalua
function Contador() {
  const [n, setN] = createSignal(0);
  console.log("cuerpo Solid"); // se imprime UNA sola vez en toda la vida
  return <button onClick={() => setN(n() + 1)}>{n()}</button>;
}
