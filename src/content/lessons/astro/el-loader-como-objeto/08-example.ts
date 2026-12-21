const data = await parseData({ id: item.id, data: item });
// data esta validado contra el schema; si no cumpliera, parseData habria lanzado
store.set({ id: item.id, data, digest: generateDigest(data) });
