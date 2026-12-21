// lo que escribes
<span>{props.nombre}</span>

// lo que genera el compilador (idea aproximada)
const span = document.createElement("span");
createRenderEffect(() => (span.textContent = props.nombre));
