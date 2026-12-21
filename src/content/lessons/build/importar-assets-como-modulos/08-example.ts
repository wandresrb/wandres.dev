// El archivo como Web Worker instanciable
import CrearWorker from "./tarea.js?worker";
const w = new CrearWorker();

// Un modulo WebAssembly con su inicializador
import init from "./suma.wasm?init";
const instancia = await init();
