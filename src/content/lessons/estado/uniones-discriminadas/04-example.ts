type Peticion<T> =
  | { estado: "inactiva" }
  | { estado: "cargando" }
  | { estado: "error"; mensaje: string; codigo: number }
  | { estado: "exito"; datos: T; recibidoEn: number };
