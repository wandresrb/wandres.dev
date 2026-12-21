import * as THREE from 'three';

// Textura de damero generada por codigo, util para auditar UV.
function damero(casillas = 8, lado = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = lado;
  const ctx = canvas.getContext('2d');
  const paso = lado / casillas;

  for (let y = 0; y < casillas; y++) {
    for (let x = 0; x < casillas; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#cdd6f4' : '#585b70';
      ctx.fillRect(x * paso, y * paso, paso, paso);
    }
  }

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  return textura;
}

const material = new THREE.MeshBasicMaterial({ map: damero(8) });
