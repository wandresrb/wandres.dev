const puedeEditar = memo(() => sesionActiva() && usuario().rol === 'editor');
