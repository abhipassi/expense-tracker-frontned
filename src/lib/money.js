export function formatMinor(amountMinor, currency = 'INR') {
  const amount = (amountMinor || 0) / 100;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);
}

export function toMinor(amountMajor) {
  return Math.round(Number(amountMajor) * 100);
}
