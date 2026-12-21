import { varying, positionLocal, normalLocal } from 'three/tsl';

// Forma funcional, con nombre opcional.
const vAltura = varying( positionLocal.y, 'vAltura' );

// Forma encadenada, equivalente.
const vAltura2 = positionLocal.y.toVarying( 'vAltura' );

// Forzar el calculo a la etapa de vertice sin nombrarlo.
const vNormal = normalLocal.toVertexStage();
