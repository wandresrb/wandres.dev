const info = adapter.info;
console.log(info.vendor, info.architecture, info.device, info.description);
console.log('subgrupo entre', info.subgroupMinSize, 'y', info.subgroupMaxSize);
console.log('es adaptador de reserva:', info.isFallbackAdapter);
