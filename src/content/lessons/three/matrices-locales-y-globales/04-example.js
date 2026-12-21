import * as THREE from 'three';

// Actualiza solo la cadena de ancestros: lo minimo para leer este objeto.
hijo.updateWorldMatrix(true, false);

// Actualiza el objeto y todo su subarbol, sin tocar los ancestros.
grupo.updateWorldMatrix(false, true);
