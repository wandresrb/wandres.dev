/**
 * @typedef {object} ModuloEscena
 * @property {THREE.Scene} scene
 * @property {THREE.Camera} camera
 * @property {(dt: number, tiempo: number, marcoXR?: XRFrame) => void} frame
 * @property {(w: number, h: number) => void} ajustar
 * @property {() => void} destruir
 */
