// Express: rechazar datos tempranos en rutas con efectos.
app.use((req, res, next) => {
  const esTemprana = req.get('Early-Data') === '1';
  const esSegura = req.method === 'GET' || req.method === 'HEAD';

  if (esTemprana && !esSegura) {
    return res.status(425).end();       // el cliente reintentara sin 0-RTT
  }
  next();
});
