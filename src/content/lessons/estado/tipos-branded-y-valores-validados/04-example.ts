declare const marca: unique symbol;

type Marcado<T, Nombre extends string> = T & {
  readonly [marca]: Nombre;
};

type UsuarioId = Marcado<string, "UsuarioId">;
type PedidoId = Marcado<string, "PedidoId">;
type Email = Marcado<string, "Email">;
