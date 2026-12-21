const puntos = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4, 0, 0),
  new THREE.Vector3(-1, 2, 1),
  new THREE.Vector3(2, -1, -1),
  new THREE.Vector3(4, 1, 0)
]).getPoints(200);

const geometria = new THREE.BufferGeometry().setFromPoints(puntos);

const material = new THREE.LineDashedMaterial({
  color: 0xf9e2af,
  dashSize: 0.3,
  gapSize: 0.15,
  scale: 1
});

const trazo = new THREE.Line(geometria, material);
trazo.computeLineDistances();   // sin esto no hay guiones, y no hay error
scene.add(trazo);
