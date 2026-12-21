// React: el cuerpo corre en CADA render
function ContadorReact() {
  console.log("render"); // se imprime en cada actualizacion
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
