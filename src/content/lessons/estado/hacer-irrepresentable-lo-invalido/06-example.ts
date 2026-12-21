type EstadoPago =
  | { fase: "direccion" }
  | { fase: "metodo"; direccionId: string }
  | { fase: "revision"; direccionId: string; pago: Pago; cupon: Cupon }
  | { fase: "enviando"; direccionId: string; pago: Pago; cupon: Cupon }
  | { fase: "fallo"; direccionId: string; pago: Pago; cupon: Cupon; error: string }
  | { fase: "confirmado"; pedidoId: string };
