const conIva = () => precio() * (1 + iva());

<Factura total={conIva} />; // el hijo hace total() y reacciona a precio
