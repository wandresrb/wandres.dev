import { BloomEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';

const composer = new EffectComposer( renderer );
composer.addPass( new RenderPass( escena, camara ) );
composer.addPass( new EffectPass( camara, new BloomEffect() ) );
