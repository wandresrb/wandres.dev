type MarcasDeTiempo = {
  querySet: GPUQuerySet;
  beginningOfPassWriteIndex: number;
  endOfPassWriteIndex: number;
};

export class PerfiladorGPU {
  readonly disponible: boolean;
  activo = true;                       // el interruptor de la instrumentacion

  private querySet: GPUQuerySet | null = null;
  private resolucion: GPUBuffer | null = null;
  private anillo: GPUBuffer[] = [];
  private fotograma = 0;

  private readonly base = new Map<string, number>();
  private readonly orden: string[] = [];
  private readonly bytes: number;
  private readonly consultas: number;

  private readonly medias = new Map<string, number>();
  private readonly alfa = 0.1;

  constructor(
    private readonly device: GPUDevice,
    nombres: string[],
    private readonly profundidad = 3,
  ) {
    this.disponible = device.features.has("timestamp-query");
    this.consultas = nombres.length * 2;
    this.bytes = this.consultas * 8;

    if (!this.disponible) return;
    if (this.consultas > 4096) throw new Error("Mas de 2048 passes: imposible");

    nombres.forEach((nombre, i) => {
      this.base.set(nombre, i * 2);
      this.orden.push(nombre);
    });

    this.querySet = device.createQuerySet({
      label: "perfilador",
      type: "timestamp",
      count: this.consultas,
    });

    this.resolucion = device.createBuffer({
      label: "perfilador: resolucion",
      size: this.bytes,
      usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
    });

    for (let i = 0; i < profundidad; i++) {
      this.anillo.push(device.createBuffer({
        label: `perfilador: lectura ${i}`,
        size: this.bytes,
        usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
      }));
    }
  }

  /** Se pasa tal cual al descriptor del pass. undefined = sin instrumentar. */
  marcas(nombre: string): MarcasDeTiempo | undefined {
    if (!this.activo || !this.querySet) return undefined;
    const b = this.base.get(nombre);
    if (b === undefined) return undefined;
    return {
      querySet: this.querySet,
      beginningOfPassWriteIndex: b,
      endOfPassWriteIndex: b + 1,
    };
  }
}
