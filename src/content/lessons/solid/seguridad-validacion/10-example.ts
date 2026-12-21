export class HttpError extends Error {
  constructor(readonly status: number, mensaje: string) {
    super(mensaje);
    this.name = "HttpError";
  }
}
