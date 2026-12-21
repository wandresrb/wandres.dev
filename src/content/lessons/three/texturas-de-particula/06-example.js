import * as THREE from 'three';

function texturaDeParticula(lado = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = lado;

  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(
    lado / 2, lado / 2, 0,
    lado / 2, lado / 2, lado / 2
  );
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, lado, lado);

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

const material = new THREE.PointsMaterial({
  map: texturaDeParticula(),
  color: 0xfab387,
  size: 0.5,
  sizeAttenuation: true,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});
