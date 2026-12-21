controls.addEventListener( 'start', () => renderer.setPixelRatio( 1 ) );
controls.addEventListener( 'end', () => renderer.setPixelRatio( Math.min( devicePixelRatio, 2 ) ) );
