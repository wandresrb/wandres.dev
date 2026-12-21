// Aproximadamente lo que produce un objetivo antiguo: mas largo y mas lento
function cargar(id) {
  return _asyncToGenerator(function* () {
    var _yield = yield pedir("/api/".concat(id)),
        datos = _yield.datos,
        meta = _yield.meta;
    return _objectSpread(_objectSpread({}, meta), {}, { total: datos.length });
  })();
}
