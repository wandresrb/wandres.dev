const cualquiera = /* una instancia obtenida como sea, por ejemplo desde un breakpoint */ $0.__vue__ ?? null;
queryObjects(Object.getPrototypeOf(cualquiera).constructor);
