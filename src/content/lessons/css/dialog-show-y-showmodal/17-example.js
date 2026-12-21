if (!('closedBy' in HTMLDialogElement.prototype)) {
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
