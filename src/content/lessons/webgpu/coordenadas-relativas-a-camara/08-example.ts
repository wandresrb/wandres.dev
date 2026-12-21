const UMBRAL = 10_000;

interface Reubicable {
  reubicar(delta: Vec3): void;
}

class Mundo {
  /** Desplazamiento absoluto acumulado, en f64. La posicion real de algo
   *  es su posicion local mas este vector. */
  origen: [number, number, number] = [0, 0, 0];
  suscriptores: Reubicable[] = [];

  rebasar(camara: { posicion: [number, number, number] }): boolean {
    const [x, y, z] = camara.posicion;
    if (Math.hypot(x, y, z) < UMBRAL) return false;

    const delta: Vec3 = [-x, -y, -z];
    this.origen[0] -= delta[0];
    this.origen[1] -= delta[1];
    this.origen[2] -= delta[2];

    for (const s of this.suscriptores) s.reubicar(delta);
    camara.posicion = [0, 0, 0];
    return true;
  }
}
