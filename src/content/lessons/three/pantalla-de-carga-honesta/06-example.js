const progreso = crearProgreso(manifiesto, (f) => {
  barra.style.setProperty('--avance', String(f));
  etiqueta.textContent = `${Math.round(f * 100)} %`;
});

const url = '/modelos/escena.glb';
loader.load(
  url,
  (gltf) => { progreso.completar(url); scene.add(gltf.scene); },
  progreso.progresoDe(url),
  (e) => console.warn(e),
);
