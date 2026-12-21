type ConEtiqueta<D> = D & { label: string };

class Fabrica {
  constructor(
    private readonly device: GPUDevice,
    private readonly prefijo = "",
  ) {}

  /** Una fábrica hija que antepone su propio tramo a todo lo que cree. */
  rama(nombre: string): Fabrica {
    return new Fabrica(this.device, `${this.prefijo}${nombre}/`);
  }

  buffer(d: ConEtiqueta<GPUBufferDescriptor>): GPUBuffer {
    return this.device.createBuffer({ ...d, label: this.prefijo + d.label });
  }

  textura(d: ConEtiqueta<GPUTextureDescriptor>): GPUTexture {
    return this.device.createTexture({ ...d, label: this.prefijo + d.label });
  }

  bindGroup(d: ConEtiqueta<GPUBindGroupDescriptor>): GPUBindGroup {
    return this.device.createBindGroup({ ...d, label: this.prefijo + d.label });
  }

  pipelineRender(d: ConEtiqueta<GPURenderPipelineDescriptor>): GPURenderPipeline {
    return this.device.createRenderPipeline({ ...d, label: this.prefijo + d.label });
  }
}
