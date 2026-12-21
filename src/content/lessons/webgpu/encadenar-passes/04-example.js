// Dos targets identicos y dos bind groups cruzados, creados una sola vez.
const ping = crearTarget(), pong = crearTarget();
const grupoLeePing = crearGrupo(ping), grupoLeePong = crearGrupo(pong);

let leeDe = grupoLeePing, escribeEn = pong;

for (let i = 0; i < iteraciones; i++) {
  const p = encoder.beginRenderPass({
    label: `desenfoque ${i}`,
    colorAttachments: [{
      view: escribeEn.createView(),
      loadOp: 'clear',            // vamos a escribir cada pixel: no cargues
      storeOp: 'store',
      clearValue: { r: 0, g: 0, b: 0, a: 0 },
    }],
  });
  p.setPipeline(pipeDesenfoque);
  p.setBindGroup(0, leeDe);
  p.draw(3);
  p.end();

  // Intercambio: lo que acabamos de escribir se convierte en la entrada.
  [leeDe, escribeEn] = [escribeEn === pong ? grupoLeePong : grupoLeePing,
                        escribeEn === pong ? ping : pong];
}
