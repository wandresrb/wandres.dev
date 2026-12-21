const params = new URLSearchParams('?q=botas&tag=agua&tag=goma');

params.get('q');        // "botas"
params.get('page');     // null  — la clave no existe
params.getAll('tag');   // ["agua", "goma"]  — clave repetida

params.set('page', '2');       // ?q=botas&tag=agua&tag=goma&page=2
params.delete('tag');          // borra TODAS las claves 'tag'
params.toString();             // "q=botas&page=2"  — reserializado y codificado
