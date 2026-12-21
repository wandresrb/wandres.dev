  /** Grabar fuera de cualquier pass, justo antes de finish(). */
  resolver(encoder: GPUCommandEncoder): void {
    if (!this.activo || !this.querySet || !this.resolucion) return;

    encoder.resolveQuerySet(this.querySet, 0, this.consultas, this.resolucion, 0);

    const destino = this.anillo[this.fotograma % this.profundidad];
    if (destino.mapState !== "unmapped") return;   // GPU muy retrasada: saltamos

    encoder.copyBufferToBuffer(this.resolucion, 0, destino, 0, this.bytes);
    this.pendienteDeLeer = destino;
  }

  private pendienteDeLeer: GPUBuffer | null = null;

  /** Llamar justo despues de queue.submit(). No devuelve promesa a proposito. */
  recoger(): void {
    this.fotograma++;
    const destino = this.pendienteDeLeer;
    this.pendienteDeLeer = null;
    if (!destino) return;

    destino.mapAsync(GPUMapMode.READ).then(() => {
      const crudos = new BigInt64Array(destino.getMappedRange());
      for (let i = 0; i < this.orden.length; i++) {
        const inicio = crudos[i * 2];
        const fin = crudos[i * 2 + 1];
        if (fin <= inicio) continue;             // ranura no escrita este fotograma
        const ms = Number(fin - inicio) / 1e6;
        const nombre = this.orden[i];
        const previa = this.medias.get(nombre);
        this.medias.set(
          nombre,
          previa === undefined ? ms : previa + this.alfa * (ms - previa),
        );
      }
      destino.unmap();
    }).catch(() => { /* dispositivo perdido a mitad: ignorar */ });
  }
