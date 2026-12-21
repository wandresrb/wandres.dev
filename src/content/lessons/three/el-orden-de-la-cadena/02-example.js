composer.addPass( new RenderPass( escena, camara ) );
composer.addPass( ssaoPass );
composer.addPass( bokehPass );
composer.addPass( bloomPass );
composer.addPass( outlinePass );
composer.addPass( smaaPass );
composer.addPass( new OutputPass() );
