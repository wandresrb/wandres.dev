class GestorDeVariantes {
  constructor(device, modulo, descriptorBase) {
    this.device = device;
    this.modulo = modulo;
    this.base = descriptorBase;
    this.cache = new Map();
  }

  static clave(cfg) {
    return Object.keys(cfg).sort().map((k) => `${k}=${cfg[k]}`).join('|');
  }

  obtener(cfg) {
    const clave = GestorDeVariantes.clave(cfg);
    let p = this.cache.get(clave);
    if (p) return p;

    p = this.device.createRenderPipelineAsync({
      ...this.base,
      label: `material [${clave}]`,
      vertex:   { ...this.base.vertex,   module: this.modulo, constants: cfg },
      fragment: { ...this.base.fragment, module: this.modulo, constants: cfg },
    });
    this.cache.set(clave, p);
    return p;
  }
}
