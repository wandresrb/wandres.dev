// cualquier componente, en cualquier parte del arbol
import { count, incrementar } from "../store/contador";

function Boton() {
  return <button onClick={incrementar}>Total: {count()}</button>;
}
