// Todos estos rompen la hidratacion.
<span>{new Date().toLocaleTimeString()}</span>      // hora distinta
<div id={'x-' + Math.random()}>...</div>            // aleatorio distinto
{typeof window !== 'undefined' && <Widget />}       // rama distinta
<p>{navigator.language}</p>                          // no existe en servidor
<time>{fecha.toLocaleDateString()}</time>            // zona horaria distinta
