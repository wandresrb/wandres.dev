type Pago =
  | { fase: "tarjeta"; token: string }
  | { fase: "transferencia"; ultimos4: string };

type Cupon =
  | { aplicado: false }
  | { aplicado: true; codigo: string; descuento: number };
