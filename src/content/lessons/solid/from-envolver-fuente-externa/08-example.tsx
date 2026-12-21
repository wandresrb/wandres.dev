const mensaje = from<string>(fuenteWebSocket);
// en el JSX, cubres el hueco inicial
<p>{mensaje() ?? "conectando…"}</p>
