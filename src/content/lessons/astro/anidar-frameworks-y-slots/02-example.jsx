// Panel.jsx de React
import Fila from './Fila.jsx';         // OK: React dentro de React
// import Grafico from './G.svelte';   // no tiene sentido: React no renderiza Svelte

export default function Panel({ children }) {
  return (
    <div class="panel">
      <Fila />
      {children}
    </div>
  );
}
