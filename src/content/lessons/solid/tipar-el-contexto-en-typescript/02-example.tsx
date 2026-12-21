import { type Accessor } from "solid-js";

type Tema = "claro" | "oscuro";

interface TemaContextValor {
  tema: Accessor<Tema>; // un getter reactivo, no un Tema suelto
  alternar: () => void; // una accion que muta la fuente
}
