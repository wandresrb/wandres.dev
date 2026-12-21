catch (e) {
  if (e.code === 'NO_EXISTE') return avisar(t('proyecto.no_existe'));
  if (e.code === 'RED')       return reintentarMasTarde();
  registrar(e.code, e.message);
  avisar(t('generico'));
}
