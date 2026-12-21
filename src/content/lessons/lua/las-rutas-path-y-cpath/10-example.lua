local raiz = os.getenv("MI_APP_RAIZ") or "."
package.path = raiz .. "/lib/?.lua;" .. raiz .. "/lib/?/init.lua;" .. package.path
