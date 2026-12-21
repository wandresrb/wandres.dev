// El tipo de codigo que sobra desde 2023.
const obs = new MutationObserver(() => {
  for (const card of document.querySelectorAll('.card')) {
    card.classList.toggle('card--con-imagen', !!card.querySelector(':scope > img'));
  }
});
obs.observe(document.body, { childList: true, subtree: true });
