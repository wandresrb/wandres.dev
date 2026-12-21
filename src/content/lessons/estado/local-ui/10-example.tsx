// Solid: el signal vive en el ambito de la funcion componente
function Acordeon() {
  const [abierto, setAbierto] = createSignal(false);
  return <button onClick={() => setAbierto((v) => !v)}>Alternar</button>;
}
