// dos argumentos: propiedad y valor, sin parentesis
CSS.supports('display', 'grid');              // true

// un argumento: una condicion completa, con parentesis
CSS.supports('(display: grid)');              // true
CSS.supports('(display: grid) or (display: flex)');
CSS.supports('selector(:has(a))');
CSS.supports('not (width: 1foo)');            // true
