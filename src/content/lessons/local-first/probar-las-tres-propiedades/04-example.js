const { A, B, C } = escenario();

comprobar("conmutativa  merge A B  ==  merge B A", ORSet.merge(A, B), ORSet.merge(B, A));
comprobar("conmutativa  merge A C  ==  merge C A", ORSet.merge(A, C), ORSet.merge(C, A));
comprobar("asociativa   A con BC   ==  AB con C ",
  ORSet.merge(A, ORSet.merge(B, C)), ORSet.merge(ORSet.merge(A, B), C));
comprobar("idempotente  merge A A  ==  A       ", ORSet.merge(A, A), A);
comprobar("idempotente  merge AB B ==  merge A B",
  ORSet.merge(ORSet.merge(A, B), B), ORSet.merge(A, B));
