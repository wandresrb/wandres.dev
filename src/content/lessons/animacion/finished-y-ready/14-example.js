// Con then/catch
anim.finished.then(() => hacerAlgo()).catch(() => {});

// Con async/await, distinguiendo el motivo
try {
  await anim.finished;
  hacerAlgo();
} catch (e) {
  if (e.name !== 'AbortError') throw e;
}
