// onClick delegado: guarda el handler y registra el tipo en el document.
button.$$click = handleClick;
delegateEvents(["click"]);   // idempotente: un unico listener global por tipo

// on:click nativo: addEventListener directo sobre este nodo y solo este.
button.addEventListener("click", handleClick);
