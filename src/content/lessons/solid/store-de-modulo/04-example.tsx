import { cuenta, incrementar } from "../store/contador";

function Marcador() {
  return <p>Valor: {cuenta()}</p>;
}

function Boton() {
  return <button onClick={incrementar}>Sumar</button>;
}
