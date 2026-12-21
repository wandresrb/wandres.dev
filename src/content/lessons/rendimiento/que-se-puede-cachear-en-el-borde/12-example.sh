# Dos peticiones seguidas: la segunda deberia acertar.
curl -sI https://ejemplo.com/producto/42 | grep -iE 'age|cache|x-cache|cf-cache'
curl -sI https://ejemplo.com/producto/42 | grep -iE 'age|cache|x-cache|cf-cache'
