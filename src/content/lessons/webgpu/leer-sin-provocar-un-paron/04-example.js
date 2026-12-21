export class LectorGPU {
  /**
   * @param {GPUDevice} device
   * @param {number} tamano  bytes a leer, multiplo de 4
   * @param {number} copias  buferes del anillo, mayor que los frames en vuelo
   */
  constructor(device, tamano, copias = 4, label = 'lector') {
    this.device = device;
    this.tamano = tamano;
    this.todos = [];
    this.libres = [];
    this.porMapear = [];
    this.ultimo = null;      // ArrayBuffer con el resultado mas reciente
    this.version = 0;        // se incrementa con cada lectura completada
    this.saltadas = 0;       // diagnostico: lecturas omitidas por falta de sitio
    this.cerrado = false;

    for (let i = 0; i < copias; i++) {
      const b = device.createBuffer({
        label: `${label} staging ${i}`,
        size: tamano,
        usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
      });
      this.todos.push(b);
      this.libres.push(b);
    }
  }

  /**
   * Paso 1: durante la grabacion del fotograma.
   * Graba la copia si hay un bufer libre. Nunca espera.
   * @returns {boolean} true si la lectura se ha encolado
   */
  grabarCopia(encoder, origen, origenOffset = 0) {
    if (this.cerrado) return false;
    const staging = this.libres.pop();
    if (!staging) { this.saltadas++; return false; }
    encoder.copyBufferToBuffer(origen, origenOffset, staging, 0, this.tamano);
    this.porMapear.push(staging);
    return true;
  }

  /**
   * Paso 2: justo despues de queue.submit().
   * Lanza los mapeos sin esperarlos.
   */
  trasEnviar() {
    while (this.porMapear.length > 0) {
      const staging = this.porMapear.pop();
      staging.mapAsync(GPUMapMode.READ).then(
        () => {
          if (this.cerrado) return;
          this.ultimo = staging.getMappedRange().slice(0);  // copia antes de unmap
          this.version++;
          staging.unmap();
          this.libres.push(staging);                        // vuelve al anillo
        },
        () => {
          // Dispositivo perdido o bufer destruido: no se recicla.
        }
      );
    }
  }

  /** Libera todo. Los mapeos pendientes se rechazan y se ignoran. */
  destruir() {
    this.cerrado = true;
    this.libres.length = 0;
    this.porMapear.length = 0;
    for (const b of this.todos) b.destroy();
    this.todos.length = 0;
  }
}
