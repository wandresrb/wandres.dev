if (!('command' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', (e) => {
    const boton = e.target.closest('button[command][commandfor]');
    if (!boton) return;
    const destino = document.getElementById(boton.getAttribute('commandfor'));
    if (!destino) return;
    const cmd = boton.getAttribute('command');
    if (cmd === 'show-modal') destino.showModal();
    else if (cmd === 'close') destino.close(boton.value);
    else if (cmd === 'show-popover') destino.showPopover();
    else if (cmd === 'hide-popover') destino.hidePopover();
    else if (cmd === 'toggle-popover') destino.togglePopover();
    else if (cmd.startsWith('--')) {
      destino.dispatchEvent(
        Object.assign(new CustomEvent('command', { bubbles: true }),
                      { command: cmd, source: boton })
      );
    }
  });
}
