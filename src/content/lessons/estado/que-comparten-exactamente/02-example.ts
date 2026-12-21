// El hecho con nombre como tipo suma: la forma que comparten
// el Msg de Elm, el Action de TCA y los Intent de MVI
type Accion =
  | { tipo: 'incrementado' }
  | { tipo: 'texto/cambiado'; valor: string }
  | { tipo: 'datos/pedidos' }
// Elm y TCA lo escriben como union o enum; Kotlin como sealed interface;
// Redux como objetos con un discriminante 'type'. Mismo concepto, otro acento.
