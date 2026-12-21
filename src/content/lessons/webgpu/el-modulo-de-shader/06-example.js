// Con entryPoint explicito: robusto ante cambios en el modulo.
vertex: { module: modulo, entryPoint: 'vs' },
fragment: { module: modulo, entryPoint: 'fs', targets: [{ format }] },
