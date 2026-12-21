await renderer.init();

const backend = renderer.backend.constructor.name;

analitica( 'render_backend', {
  backend,
  nivel,
  fabricante: navigator.userAgentData ? navigator.userAgentData.platform : navigator.platform
} );
