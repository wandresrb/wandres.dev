// con Show controlas el ciclo: conserva por defecto, resetea con keyed
<Show when={pedido()} keyed>{(p) => <Detalle pedido={p} />}</Show>

// con el ternario obtienes el relevo, pero sin palancas:
// ni fallback nombrado, ni politica de identidad, ni tipo estrechado
{pedido() ? <Detalle pedido={pedido()!} /> : <Vacio />}
