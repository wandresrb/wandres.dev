export default function Nota() {
  async function abrirEditor() {
    // El editor pesado no viaja en la carga inicial:
    // se descarga en su propio chunk al pulsar
    const { montarEditor } = await import('./editor-pesado');
    montarEditor();
  }
  return <button onClick={abrirEditor}>Editar</button>;
}
