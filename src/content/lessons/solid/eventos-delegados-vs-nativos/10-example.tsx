// Fase de captura: corre antes que los handlers de los hijos.
<div oncapture:click={enCaptura}>zona</div>

// Evento personalizado con mayusculas que emite un web component.
<mi-widget on:MiEvento={alCustom} />

// Opciones del listener nativo: passive, once, capture.
<div on:wheel={{ passive: true, handleEvent: alScroll }} />
