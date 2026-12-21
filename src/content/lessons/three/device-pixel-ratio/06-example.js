import * as THREE from 'three';

const OBJETIVO_MS = 16.7;
const MIN = 0.6;
const MAX = 2;

let escala = Math.min(window.devicePixelRatio, MAX);
let acumulado = 0;
let cuenta = 0;

export function ajustarResolucion(renderer, camera, dtMs) {
  acumulado += dtMs;
  cuenta += 1;
  if (cuenta < 30) return;                    // decidir con medio segundo de datos

  const medio = acumulado / cuenta;
  acumulado = 0;
  cuenta = 0;

  const anterior = escala;
  if (medio > OBJETIVO_MS * 1.2) escala = Math.max(MIN, escala - 0.1);
  else if (medio < OBJETIVO_MS * 0.7) escala = Math.min(MAX, escala + 0.1);

  if (escala !== anterior) {
    renderer.setPixelRatio(escala);
    const canvas = renderer.domElement;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.updateProjectionMatrix();
  }
}
