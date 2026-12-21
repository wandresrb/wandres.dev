import { render } from "solid-js/web";
import Widget from "./Widget";

// Montar una isla de Solid dentro de cualquier pagina, sin tocar el resto.
render(() => <Widget />, document.getElementById("panel"));
