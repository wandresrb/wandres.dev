int nums[3] = {10, 20, 30};
int *p = nums;        // p apunta al primer elemento
printf("%d\n", *p);   // 10
p++;                  // avanza UN int (4 bytes), no un byte
printf("%d\n", *p);   // 20
printf("%d\n", *(p + 1)); // 30 — un elemento más allá
