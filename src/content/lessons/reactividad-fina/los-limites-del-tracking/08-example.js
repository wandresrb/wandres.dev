const lista = senal([1, 2, 3]);

lista().push(4);         // muta el array. El motor no se entera de nada.
lista.set([...lista(), 4]);   // esto si notifica
