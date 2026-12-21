local function soy_reanudable()
  local yo, es_principal = coroutine.running()
  return coroutine.isyieldable(), es_principal, coroutine.status(yo)
end
