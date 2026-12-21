// anti-patron: la condicion se evalua una sola vez, al montar
function Mal(props) {
  if (props.n > 10) return <p>Muchos</p>;   // no reacciona a props.n
  return <p>Pocos</p>;
}

// correcto: la lectura reactiva vive DENTRO del JSX
function Bien(props) {
  return <p>{props.n > 10 ? "Muchos" : "Pocos"}</p>;
}
