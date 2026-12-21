// Lo que escribes
function Contador() {
  const [n, setN] = createSignal(0);
  return <p class="c">Total: {n()}</p>;
}

// A lo que compila (esencia, simplificada)
const _tmpl = template(`<p class="c">Total: `);
function Contador() {
  const [n, setN] = createSignal(0);
  const root = _tmpl();                 // clona el DOM estatico una vez
  insert(root, n);                      // crea una computacion para lo dinamico
  return root;
}
