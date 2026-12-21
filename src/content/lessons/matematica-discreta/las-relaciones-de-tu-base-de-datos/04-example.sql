select distinct e.autor_id, t.tema_id
from escribio e
join trata t on t.libro_id = e.libro_id;
