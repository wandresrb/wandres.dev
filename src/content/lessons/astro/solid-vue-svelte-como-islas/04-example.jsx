// Contador.jsx de Solid
import { createSignal } from 'solid-js';

export default function Contador() {
  const [n, setN] = createSignal(0);
  return <button onClick={() => setN(n() + 1)}>Valor: {n()}</button>;
}
