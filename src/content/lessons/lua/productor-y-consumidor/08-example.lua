local ok, err = coroutine.resume(etapa)
if not ok then
  error(debug.traceback(etapa, err), 0)
end
