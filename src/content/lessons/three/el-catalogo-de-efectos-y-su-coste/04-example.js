import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';

const ssao = new SSAOPass( escena, camara, innerWidth, innerHeight, 32 );
ssao.kernelRadius = 8;
ssao.minDistance  = 0.005;
ssao.maxDistance  = 0.1;
