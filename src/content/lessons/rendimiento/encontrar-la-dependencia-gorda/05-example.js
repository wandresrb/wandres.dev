import uniqBy from 'lodash-es/uniqBy';  // arrastra solo lo necesario
const nombres = uniqBy(usuarios, 'id');
