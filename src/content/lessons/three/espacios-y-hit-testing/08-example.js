import * as THREE from 'three';
import { ARButton } from 'three/addons/webxr/ARButton.js';

let fuenteHitTest = null;
let hitTestPedido = false;

const reticula = new THREE.Mesh(
  new THREE.RingGeometry(0.08, 0.1, 32).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: 0x88ccff }),
);
reticula.matrixAutoUpdate = false;   // la matriz la escribimos nosotros
reticula.visible = false;
scene.add(reticula);

document.body.appendChild(
  ARButton.createButton(renderer, { requiredFeatures: ['hit-test'] }),
);

function frame(tiempo, marco) {
  if (marco) {
    const espacio = renderer.xr.getReferenceSpace();
    const sesion = renderer.xr.getSession();

    // Fase 1: pedir la fuente, una sola vez por sesion
    if (!hitTestPedido) {
      hitTestPedido = true;

      sesion.requestReferenceSpace('viewer').then((espacioVisor) => {
        sesion.requestHitTestSource({ space: espacioVisor }).then((fuente) => {
          fuenteHitTest = fuente;
        });
      });

      sesion.addEventListener('end', () => {
        hitTestPedido = false;
        fuenteHitTest = null;
      });
    }

    // Fase 2: consultar los resultados de este fotograma
    if (fuenteHitTest) {
      const resultados = marco.getHitTestResults(fuenteHitTest);

      if (resultados.length > 0) {
        // Fase 3: convertir la pose a una matriz del grafo de escena
        const pose = resultados[0].getPose(espacio);
        reticula.visible = true;
        reticula.matrix.fromArray(pose.transform.matrix);
      } else {
        reticula.visible = false;
      }
    }
  }

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(frame);
