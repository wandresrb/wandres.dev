:args `rg -l funcionVieja`       " o desde dentro, con acentos graves
:argdo %s/funcionVieja/funcionNueva/ge | update
