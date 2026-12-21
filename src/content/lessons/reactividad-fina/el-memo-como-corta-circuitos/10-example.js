const visibles = memo(() => todos().filter(t => !t.hecha));
