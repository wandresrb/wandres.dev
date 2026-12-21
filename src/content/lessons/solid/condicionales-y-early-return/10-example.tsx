import { Dynamic } from "solid-js/web";

const registro = { alfa: Alfa, beta: Beta };
<Dynamic component={registro[tipo()]} etiqueta="hola" />
