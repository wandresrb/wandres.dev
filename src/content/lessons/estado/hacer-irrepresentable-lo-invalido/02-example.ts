type EstadoPago = {
  direccionId?: string;
  metodo?: "tarjeta" | "transferencia";
  tarjetaToken?: string;
  ibanUltimos4?: string;
  cupon?: string;
  descuento?: number;
  enviando: boolean;
  errorEnvio?: string;
  pedidoId?: string;
};
