const gestor = new THREE.LoadingManager();

gestor.onStart = (url, cargados, total) => {
  document.body.dataset.cargando = 'si';
};

gestor.onProgress = (url, cargados, total) => {
  const fraccion = cargados / total;
  barra.style.setProperty('--progreso', String(fraccion));
};

gestor.onLoad = () => {
  document.body.dataset.cargando = 'no';
};

gestor.onError = (url) => {
  console.error('no se pudo cargar', url);
};

const texturas = new THREE.TextureLoader(gestor);
const modelos = new GLTFLoader(gestor);
