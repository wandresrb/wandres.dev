const hayEntradaPendiente = typeof navigator.scheduling?.isInputPending === 'function'
  ? () => navigator.scheduling.isInputPending()
  : () => false;    // sin la API, asumimos que no hay entrada y cedemos por tiempo
