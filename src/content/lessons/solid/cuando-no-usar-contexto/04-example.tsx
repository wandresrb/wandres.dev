// Singleton: import y usa, desde cualquier parte
import { tema } from "../store/tema";

function BotonTema() {
  return <button onClick={tema.alternar}>Tema</button>;
}
