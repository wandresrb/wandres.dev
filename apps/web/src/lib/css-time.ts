export const cssTimeToSeconds = (value: string): number | null => {
  const amount = parseFloat(value);
  if (!Number.isFinite(amount)) return null;
  return value.trim().endsWith("ms") ? amount / 1000 : amount;
};
