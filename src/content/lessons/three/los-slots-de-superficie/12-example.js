import { normalMap, texture, normalLocal, normalize } from 'three/tsl';

// Desde un mapa de normales en espacio tangente.
material.normalNode = normalMap( texture( mapaNormal ) );

// Aplanado deliberado: normal geometrica sin mapas.
material.normalNode = normalLocal;
