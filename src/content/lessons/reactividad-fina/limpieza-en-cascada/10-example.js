efecto(() => {
const control = new AbortController();
alLimpiar(() => control.abort());
fetch(`/api/${id()}`, { signal: control.signal })
    .then(r => r.json())
    .then(d => datos.set(d))
    .catch(e => { if (e.name !== 'AbortError') throw e; });
});
