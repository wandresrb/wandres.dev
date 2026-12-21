// La frontera hecha explicita en el modelo de datos.
type TareaLocal = {
  id: string;
  titulo: string;              // autoridad: esta replica
  notas: string;               // autoridad: esta replica
  clienteId: string;           // referencia, no copia
  facturaId: string | null;    // referencia a algo que decide el servidor
};

type ClienteProyectado = Readonly<{
  id: string;
  nombre: string;              // autoridad: el servidor
  sincronizadoEn: number;      // la proyeccion declara su antiguedad
}>;
// Si algun dia alguien anade nombreCliente a TareaLocal, la frontera se rompe
// y nadie se dara cuenta hasta que los dos nombres discrepen en produccion.
