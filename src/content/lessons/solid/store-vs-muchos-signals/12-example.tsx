import { unwrap, reconcile } from "solid-js/store";

// Serializar: el store es un objeto, unwrap te da el plano
localStorage.setItem("doc", JSON.stringify(unwrap(doc)));

// Hidratar desde el servidor conservando la identidad de las filas
setDoc("bloques", reconcile(bloquesDelServidor));
