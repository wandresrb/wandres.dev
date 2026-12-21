// Solid sabe que value en un input es una propiedad: enlaza la propiedad viva.
<input value={texto()} onInput={(e) => setTexto(e.currentTarget.value)} />

// data-* y aria-* no son propiedades: van como atributos, correctamente.
<div data-estado={estado()} aria-expanded={abierto() ? "true" : "false"} />
