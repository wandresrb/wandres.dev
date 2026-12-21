async function esperar(anim) {
  try { await anim.finished; return true; }
  catch (e) { if (e.name === 'AbortError') return false; throw e; }
}
