/* el kernel tapona la cola para acumular y fusionar antes de despachar */
struct blk_plug plug;

blk_start_plug(&plug);
submit_bio(bio_a);       /* sectores 100..107 */
submit_bio(bio_b);       /* sectores 108..115: back-merge con el anterior */
submit_bio(bio_c);       /* sectores  92..99:  front-merge por delante   */
blk_finish_plug(&plug);  /* se vuelca ya fusionado en una sola request */
