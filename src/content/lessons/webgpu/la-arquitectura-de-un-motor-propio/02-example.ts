/** La escena es datos puros: ni un solo objeto de WebGPU aquí dentro. */
export interface Malla {
  geometria: IdGeometria;
  material: IdMaterial;
  transformacion: Float32Array;   // 16 flotantes
  esfera: { centro: [number, number, number]; radio: number };
  visible: boolean;
}

export interface Escena {
  mallas: Malla[];
  luces: Luz[];
  camara: Camara;
}
