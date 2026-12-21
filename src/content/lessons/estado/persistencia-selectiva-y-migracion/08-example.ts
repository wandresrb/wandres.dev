// Retirar un campo del disco es tambien una migracion:
4: (e) => { const { tokenViejo, ...resto } = e; return resto } // borra el huerfano
