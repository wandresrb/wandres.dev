const [fatal, setFatal] = createSignal<Error>();
// leer esto en el render relanza el error donde ErrorBoundary lo captura
const guardia = () => { const e = fatal(); if (e) throw e; };

const alPulsar = async () => {
  try { await accionRiesgosa(); }
  catch (e) { setFatal(e as Error); } // el evento no puede lanzar al limite, pero un signal si
};
