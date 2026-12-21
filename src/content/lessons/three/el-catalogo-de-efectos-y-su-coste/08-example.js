import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

const bokeh = new BokehPass( escena, camara, {
  focus: 8.0,        // distancia enfocada, en unidades de mundo
  aperture: 0.00015, // apertura: mas alta, menos profundidad de campo
  maxblur: 0.01      // radio maximo del desenfoque
} );

// Ajustar en caliente:
bokeh.uniforms.focus.value = 5.0;
