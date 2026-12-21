// En lo que compila Solid, de forma simplificada
const _tmpl = template(`<div>Hola, </div>`);

function Saludo(props) {
  const el = _tmpl();            // clona un nodo real, una vez
  insert(el, props.nombre);     // efecto: mantiene el texto en sync
  effect(() => setAttribute(el, "class", props.tema));  // efecto para la clase
  return el;                    // devuelve un nodo del DOM, no un objeto describiendolo
}
