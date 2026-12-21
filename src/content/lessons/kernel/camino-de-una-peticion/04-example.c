struct blk_plug plug;

blk_start_plug(&plug);
for (i = 0; i < n; i++)
	submit_bio(bios[i]);   /* se acumulan en la lista del plug, no se despachan */
blk_finish_plug(&plug);    /* aqui se vuelcan juntas: se fusionan y despachan */
