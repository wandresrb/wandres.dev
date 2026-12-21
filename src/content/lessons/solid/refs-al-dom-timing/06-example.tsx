// Lo que escribes:
<input ref={campo} />;

// Lo que el compilador emite, en esencia:
const _el = document.createElement("input");
campo = _el;                 // asignacion inmediata, en la creacion
// ... mas tarde el padre hace parent.appendChild(_el)
