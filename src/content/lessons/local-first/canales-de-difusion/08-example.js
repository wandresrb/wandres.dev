// Ciclo de vida honesto del canal, atado a la visibilidad del documento
let canal = null;

function abrir() {
  canal = new BroadcastChannel('datos');
  canal.onmessage = manejar;
  reconciliarDesdeIndexedDB();      // lo perdido no se recupera: se relee
}

addEventListener('pagehide', () => { canal?.close(); canal = null; });
addEventListener('pageshow', abrir);
