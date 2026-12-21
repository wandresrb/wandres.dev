let Epoca = 0;   // se incrementa una vez por ciclo de trabajo

function vigente(nodo) {
  if (nodo.verificadoEn === Epoca) return true;   // ya comprobado en este ciclo
  nodo.verificadoEn = Epoca;
  // ... recorrido normal
}
