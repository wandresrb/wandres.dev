export interface Backend {
  readonly tipo: 'webgpu' | 'webgl2';
  crearMalla(datos: DatosMalla): Malla;
  crearMaterial(desc: DescMaterial): Material;
  render(escena: Escena, camara: Camara): void;
  destruir(): void;
}
