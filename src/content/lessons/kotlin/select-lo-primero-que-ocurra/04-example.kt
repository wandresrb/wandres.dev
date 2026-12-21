// Enviar a la primera cola que acepte, sin bloquear en ninguna.
select<Unit> {
    rapida.onSend(evento) { }
    lenta.onSend(evento) { }
}
