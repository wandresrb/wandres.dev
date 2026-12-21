// bien: condicional inline; el compilador lo envuelve en un memo
<div>{cond() ? <A /> : <B />}</div>

// mal: al sacar la decision del JSX, ni siquiera reacciona
const rama = cond() ? <A /> : <B />;   // se evalua UNA vez en el cuerpo
<div>{rama}</div>
